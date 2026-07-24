import os
import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

content = content.replace("""  const handleUpdateProjectStatus = (projectId: string, newStatus: any) => {
    setProjects(prev => prev.map(p => p.id === projectId ? { ...p, status: newStatus } : p));
  };""", """  const handleUpdateProjectStatus = (projectId: string, newStatus: any) => {
    setProjects(prev => {
      const next = prev.map(p => p.id === projectId ? { ...p, status: newStatus } : p);
      SyncService.push({ projects: next });
      return next;
    });
  };""")

content = content.replace("""  const handleUpdateProjectDetails = (updatedProject: BookProject) => {
    setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));
  };""", """  const handleUpdateProjectDetails = (updatedProject: BookProject) => {
    setProjects(prev => {
      const next = prev.map(p => p.id === updatedProject.id ? updatedProject : p);
      SyncService.push({ projects: next });
      return next;
    });
  };""")

with open('src/App.tsx', 'w') as f:
    f.write(content)
