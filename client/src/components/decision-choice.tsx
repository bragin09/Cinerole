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
  passive: Shield,
  mythic: VenetianMask,
  sacrificial: Shield
};

export function DecisionChoice({ choice, onSelect, disabled }: DecisionChoiceProps) {
  const RiskIcon = riskIcons[choice.riskLevel];
  const TypeIcon = typeIcons[choice.type as keyof typeof typeIcons] || Shield;
  
  return (
    <Button
      variant="ghost"
      className={`w-full text-left p-6 bg-gray-800/80 hover:bg-gray-700/90 transition-all duration-300 border-l-4 ${borderColors[choice.riskLevel]} choice-button min-h-[120px] flex flex-col items-start justify-start`}
      onClick={() => onSelect(choice)}
      disabled={disabled}
    >
      <div className="flex items-start justify-between w-full mb-3">
        <span className="font-semibold text-white text-base leading-relaxed flex-1 pr-4">{choice.text}</span>
        <div className="flex items-center text-sm text-gray-300 flex-shrink-0">
          <RiskIcon className={`w-4 h-4 mr-2 ${riskColors[choice.riskLevel]}`} />
          <span className="capitalize font-medium">{choice.type}</span>
        </div>
      </div>
      <p className="text-gray-300 text-sm leading-relaxed text-left w-full mt-auto">{choice.description}</p>
    </Button>
  );
}
