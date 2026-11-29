import projectsData from './projectsData.json';
import { ProjectRecord } from '../types';
import { repository } from '../db/repository';

export async function initializeProjectLibrary(): Promise<ProjectRecord[]> {
  const existingCount = await repository.getProjectCount();
  if (existingCount >= 700) {
    return repository.getProjects();
  }

  console.log(`Seeding library with ${(projectsData as any[]).length} curated project records...`);
  const projects = (projectsData as unknown) as ProjectRecord[];
  await repository.saveProjectsBulk(projects);
  return projects;
}
