import { Button } from "@/components/ui/button";
import { Bolt, Search, VenetianMask, Shield } from "lucide-react";
import type { Choice } from "@shared/schema";

interface DecisionChoiceProps {
  choice: Choice;
  onSelect: (choice: Choice) => void;
  disabled?: boolean;
}

const riskIcons = {
  low: Shield,
  medium: Search,
  high: Bolt
};

const riskColors = {
  low: "text-green-500",
  medium: "text-blue-500", 
  high: "text-red-500"
};

const borderColors = {
  low: "border-green-500",
  medium: "border-blue-500",
  high: "border-red-500"
};

const typeIcons = {
  analytical: Search,
  diplomatic: VenetianMask,
  aggressive: Bolt,
  passive: Shield
};

export function DecisionChoice({ choice, onSelect, disabled }: DecisionChoiceProps) {
  const RiskIcon = riskIcons[choice.riskLevel];
  const TypeIcon = typeIcons[choice.type];
  
  return (
    <Button
      variant="ghost"
      className={`w-full text-left p-4 bg-gray-800 hover:bg-gray-700 transition-colors border-l-4 ${borderColors[choice.riskLevel]} choice-button`}
      onClick={() => onSelect(choice)}
      disabled={disabled}
    >
      <div className="flex items-center justify-between">
        <span className="font-medium">{choice.text}</span>
        <div className="flex items-center text-sm text-gray-400">
          <RiskIcon className={`w-4 h-4 mr-2 ${riskColors[choice.riskLevel]}`} />
          <span className="capitalize">{choice.type}</span>
        </div>
      </div>
      <p className="text-gray-400 text-sm mt-2 text-left">{choice.description}</p>
    </Button>
  );
}
