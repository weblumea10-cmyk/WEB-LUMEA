
import React from 'react';
import { Project } from '../types';
import { Layout, Clock, ChevronRight } from 'lucide-react';

interface ProjectCardProps {
  project: Project;
  onClick: (id: string) => void;
}

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onClick }) => {
  const timeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  return (
    <div 
      onClick={() => onClick(project.id)}
      className="group relative bg-[#0a0a0a] border border-neutral-800 hover:border-neutral-600 rounded-xl p-4 cursor-pointer transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 bg-neutral-900 rounded-lg group-hover:bg-neutral-800 transition-colors">
          <Layout className="w-5 h-5 text-neutral-400 group-hover:text-white" />
        </div>
        <ChevronRight className="w-4 h-4 text-neutral-600 group-hover:text-white group-hover:translate-x-1 transition-all" />
      </div>
      
      <h3 className="font-semibold text-neutral-100 mb-1 truncate">{project.name}</h3>
      <p className="text-sm text-neutral-500 line-clamp-2 mb-4 h-10">
        {project.description || "No description provided."}
      </p>
      
      <div className="flex items-center text-xs text-neutral-600 font-medium">
        <Clock className="w-3 h-3 mr-1" />
        <span>{timeAgo(project.updatedAt)}</span>
        <span className="mx-2 text-neutral-800">•</span>
        <span className="uppercase tracking-wider text-[10px]">{project.framework}</span>
      </div>
    </div>
  );
};

export default ProjectCard;
