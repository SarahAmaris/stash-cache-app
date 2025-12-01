import { Pattern, Fabric, Notion, PanelPrecut } from '../lib/supabase';
import { fractionToDecimal } from './fractionUtils';

export type MaterialStatus = {
  type: 'fabric' | 'notion' | 'precut';
  description: string;
  required: string;
  available: string;
  isSufficient: boolean;
  details?: string;
};

export type ProjectReadiness = {
  isReady: boolean;
  missingMaterials: MaterialStatus[];
  availableMaterials: MaterialStatus[];
  warnings: string[];
};

function parseRequirementLine(line: string): { description: string; quantity: string } | null {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) {
    return null;
  }

  const patterns = [
    /^([\d\s/]+)\s*(?:yards?|yds?|meters?|m)\s+(?:of\s+)?(.+)$/i,
    /^(.+?):\s*([\d\s/]+)\s*(?:yards?|yds?|meters?|m)$/i,
    /^(.+?)\s*[-–—]\s*([\d\s/]+)\s*(?:yards?|yds?|meters?|m)$/i,
    /^([\d\s/]+)\s*(.+)$/,
  ];

  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match) {
      if (match[1].match(/[\d/]/)) {
        return {
          description: match[2].trim(),
          quantity: match[1].trim(),
        };
      } else {
        return {
          description: match[1].trim(),
          quantity: match[2].trim(),
        };
      }
    }
  }

  return null;
}

function calculateTotalFabricQuantity(fabrics: Fabric[]): number {
  let total = 0;
  for (const fabric of fabrics) {
    if (fabric.quantity_unit === 'yards' || fabric.quantity_unit === 'yds') {
      total += fabric.quantity;
    } else if (fabric.quantity_unit === 'meters' || fabric.quantity_unit === 'm') {
      total += fabric.quantity * 1.09361;
    } else if (fabric.quantity_unit === 'fat quarters') {
      total += fabric.quantity * 0.25;
    } else if (fabric.quantity_unit === 'fat eighths') {
      total += fabric.quantity * 0.125;
    }
  }
  return total;
}

function checkFabricRequirements(
  pattern: Pattern,
  fabrics: Fabric[]
): MaterialStatus[] {
  const statuses: MaterialStatus[] = [];

  if (!pattern.fabric_requirements) {
    return statuses;
  }

  const lines = pattern.fabric_requirements.split('\n');
  const requirements: { description: string; quantity: number }[] = [];

  for (const line of lines) {
    const parsed = parseRequirementLine(line);
    if (parsed) {
      const quantity = fractionToDecimal(parsed.quantity);
      if (quantity > 0) {
        requirements.push({
          description: parsed.description,
          quantity,
        });
      }
    }
  }

  if (requirements.length === 0) {
    const totalRequired = fractionToDecimal(pattern.fabric_requirements);
    if (totalRequired > 0) {
      requirements.push({
        description: 'Fabric',
        quantity: totalRequired,
      });
    }
  }

  const totalAvailable = calculateTotalFabricQuantity(fabrics);

  for (const req of requirements) {
    statuses.push({
      type: 'fabric',
      description: req.description,
      required: `${req.quantity} yards`,
      available: `${totalAvailable.toFixed(2)} yards total`,
      isSufficient: totalAvailable >= req.quantity,
      details: `${fabrics.length} fabric(s) selected`,
    });
  }

  if (requirements.length === 0 && fabrics.length > 0) {
    statuses.push({
      type: 'fabric',
      description: 'Fabric',
      required: 'See pattern',
      available: `${totalAvailable.toFixed(2)} yards`,
      isSufficient: true,
      details: `${fabrics.length} fabric(s) selected`,
    });
  }

  return statuses;
}

function checkNotionRequirements(
  pattern: Pattern,
  notions: Notion[]
): MaterialStatus[] {
  const statuses: MaterialStatus[] = [];

  if (!pattern.notions_requirements) {
    return statuses;
  }

  const lines = pattern.notions_requirements.split('\n').filter(l => l.trim());

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) {
      continue;
    }

    const lowerLine = trimmed.toLowerCase();
    const hasNotion = notions.some(notion => {
      const notionName = notion.product_name?.toLowerCase() || '';
      const notionCategory = notion.category?.toLowerCase() || '';
      return lowerLine.includes(notionName) ||
             lowerLine.includes(notionCategory) ||
             notionName.includes(lowerLine.split(/[\d\s]+/)[0].trim());
    });

    statuses.push({
      type: 'notion',
      description: trimmed,
      required: 'As specified',
      available: hasNotion ? 'Available' : 'Not found',
      isSufficient: hasNotion,
    });
  }

  return statuses;
}

function checkPrecuts(
  pattern: Pattern,
  panelsPrecuts: PanelPrecut[]
): MaterialStatus[] {
  const statuses: MaterialStatus[] = [];

  if (!pattern.requires_precuts) {
    return statuses;
  }

  const requiredType = pattern.precut_type || 'precut';
  const requiredQty = pattern.precut_quantity || 1;

  const matchingPrecuts = panelsPrecuts.filter(p =>
    p.type?.toLowerCase().includes(requiredType.toLowerCase()) ||
    requiredType.toLowerCase().includes(p.type?.toLowerCase() || '')
  );

  const totalQty = matchingPrecuts.reduce((sum, p) => sum + (p.quantity || 0), 0);

  statuses.push({
    type: 'precut',
    description: `${requiredType}`,
    required: `${requiredQty}`,
    available: `${totalQty}`,
    isSufficient: totalQty >= requiredQty,
    details: `${matchingPrecuts.length} matching precut(s)`,
  });

  return statuses;
}

export function checkProjectReadiness(
  pattern: Pattern | null,
  fabrics: Fabric[],
  notions: Notion[],
  panelsPrecuts: PanelPrecut[]
): ProjectReadiness {
  if (!pattern) {
    return {
      isReady: false,
      missingMaterials: [],
      availableMaterials: [],
      warnings: ['No pattern selected'],
    };
  }

  const allStatuses: MaterialStatus[] = [
    ...checkFabricRequirements(pattern, fabrics),
    ...checkNotionRequirements(pattern, notions),
    ...checkPrecuts(pattern, panelsPrecuts),
  ];

  const missingMaterials = allStatuses.filter(s => !s.isSufficient);
  const availableMaterials = allStatuses.filter(s => s.isSufficient);

  const warnings: string[] = [];

  if (pattern.fabric_requirements && fabrics.length === 0) {
    warnings.push('No fabrics selected for this project');
  }

  if (pattern.notions_requirements && notions.length === 0) {
    warnings.push('No notions selected for this project');
  }

  if (pattern.requires_precuts && panelsPrecuts.length === 0) {
    warnings.push('No precuts/panels selected for this project');
  }

  return {
    isReady: missingMaterials.length === 0 && warnings.length === 0,
    missingMaterials,
    availableMaterials,
    warnings,
  };
}
