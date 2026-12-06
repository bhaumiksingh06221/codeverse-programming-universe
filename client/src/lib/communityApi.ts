import { apiFetch } from './api';
import type { ProjectCardItem } from '../components/projects/ProjectCard';
import type { BuildCardItem } from '../components/builds/BuildCard';

export interface CommunityBuildItem extends BuildCardItem {
  likes_count: number;
  avatar_id: string;
}

export function fetchProjects() {
  return apiFetch<{ projects: ProjectCardItem[] }>('/community/projects');
}

export function fetchBuilds() {
  return apiFetch<{ builds: CommunityBuildItem[] }>('/community/builds');
}

export function saveBuild(payload: {
  title: string;
  language: string;
  code: string;
  description: string;
  is_public: boolean;
}) {
  return apiFetch('/community/builds', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function likeBuild(id: string) {
  return apiFetch(`/community/builds/${id}/like`, { method: 'POST' });
}

export function deleteBuild(id: string) {
  return apiFetch(`/community/builds/${id}`, { method: 'DELETE' });
}
