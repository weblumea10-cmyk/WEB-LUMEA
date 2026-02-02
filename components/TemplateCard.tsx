
import React from 'react';
import { Template } from '../types';
import * as LucideIcons from 'lucide-react';

interface TemplateCardProps {
  template: Template;
  onSelect: (template: Template) => void;
}

const TemplateCard: React.FC<TemplateCardProps> = ({ template, onSelect }) => {
  // Dynamically get the icon component
  const IconComponent = (LucideIcons as any)[template.icon] || LucideIcons.File;

  return (
    <div 
      onClick={() => onSelect(template)}
      className="group bg-[#0a0a0a] border border-neutral-800 hover:border-blue-500/50 rounded-2xl p-6 cursor-pointer transition-all duration-300 relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
        <IconComponent size={80} />
      </div>
      
      <div className="flex items-center space-x-4 mb-4">
        <div className="p-3 bg-neutral-900 rounded-xl border border-neutral-800 group-hover:bg-blue-600/10 group-hover:border-blue-500/30 transition-colors">
          <IconComponent className="w-6 h-6 text-neutral-400 group-hover:text-blue-400" />
        </div>
        <div className="flex flex-col">
          <h3 className="font-bold text-white group-hover:text-blue-400 transition-colors">{template.name}</h3>
          <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-bold">{template.type}</span>
        </div>
      </div>
      
      <p className="text-sm text-neutral-500 line-clamp-2 mb-6 group-hover:text-neutral-400 transition-colors">
        {template.description}
      </p>
      
      <div className="flex items-center text-xs font-bold text-blue-500 opacity-0 group-hover:opacity-100 translate-y-2 group-hover:translate-y-0 transition-all">
        <span>Use Template</span>
        <LucideIcons.ArrowRight size={14} className="ml-2" />
      </div>
    </div>
  );
};

export default TemplateCard;
