export interface ThumbsWidgetProps {
  readonly images: readonly string[];
  readonly alt?: string;
  readonly loading?: 'lazy' | 'eager';
  readonly fit?: 'contain' | 'cover';
  readonly sizes?: string;
}
