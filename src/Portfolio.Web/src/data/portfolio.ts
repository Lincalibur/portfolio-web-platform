import { useEffect, useState } from 'react';
import { assetUrl } from '../utils/assetUrl';

export interface Spec {
  label: string;
  value: string;
}

export interface BackgroundEntry {
  kind: string;
  title: string;
  org?: string;
  period?: string;
  points: string[];
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface Contact {
  email: string;
  cell?: string;
  github: string;
  githubHandle: string;
  linkedin: string;
  linkedinHandle: string;
}

export interface Profile {
  name: string;
  role: string;
  location: string;
  /** Wrap one word in {braces} to set it in the accent serif. */
  headline: string;
  summary: string;
  cvUrl?: string;
  specs: Spec[];
  openTo: string;
  about: string[];
  quote: string;
  background: BackgroundEntry[];
  skills: SkillGroup[];
  contact: Contact;
}

export type ProjectCover =
  | 'phone'
  | 'pcb'
  | 'route'
  | 'browser'
  | 'lock'
  | 'chip'
  | 'data'
  | 'flow'
  | 'radar'
  | 'nodes';

export interface Project {
  id: string;
  title: string;
  tagline: string;
  summary: string;
  categories: string[];
  status: string;
  featured: boolean;
  cover: ProjectCover;
  /** Optional screenshot/photo; replaces the generated cover when set. */
  image?: string;
  stack: string[];
  highlights: string[];
  links: { repo?: string; live?: string };
}

export interface ProjectsData {
  categories: string[];
  projects: Project[];
}

export interface PortfolioData {
  profile: Profile;
  projects: ProjectsData;
}

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(assetUrl(path));
  if (!res.ok) throw new Error(`Failed to load ${path}`);
  return res.json() as Promise<T>;
}

export function usePortfolioData() {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([getJson<Profile>('/fixtures/profile.json'), getJson<ProjectsData>('/fixtures/projects.json')])
      .then(([profile, projects]) => {
        if (!cancelled) setData({ profile, projects });
      })
      .catch(() => {
        if (!cancelled) setError('Could not load portfolio content.');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { data, error };
}
