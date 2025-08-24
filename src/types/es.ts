export type MediaDoc = {
  id: string;
  title?: string;
  photographer?: string;
  date?: string;
  thumbnailUrl: string;
  previewUrl?: string;
  db?: string; 
  keywords?: string[];
  unsplashUrl?: any;
};

export type FiltersNormalized = {
  q?: string;
  databases?: string[];
  startDate?: string; 
  endDate?: string; 
  sort?: "newest" | "oldest";
};
