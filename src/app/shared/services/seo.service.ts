import { Injectable, inject } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common';
import { Blog } from '../../models/blog.interface';
import { Project } from '../../models/project.interface';

@Injectable({
  providedIn: 'root',
})
export class SeoService {
  private meta = inject(Meta);
  private title = inject(Title);
  private document = inject(DOCUMENT);

  private readonly author = 'Kapil Garg';
  private readonly baseUrl = 'https://www.kappilgarg.dev';
  private readonly defaultImage = 'https://www.kappilgarg.dev/assets/images/profile-pic.png';
  private readonly defaultTitle = 'Kapil Garg - Senior Java Backend Engineer & Tech Explorer';
  private readonly defaultDescription =
    'Senior Java Backend Engineer with 8+ years of experience in enterprise-grade software solutions. Specialized in Spring Boot, Angular, and modern web technologies.';

  setBlogPostMetaTags(blog: Blog): void {
    const title = `${blog.title} - Kapil Garg`;
    const url = `${this.baseUrl}/blogs/${blog.slug}`;
    const description = blog.excerpt || this.defaultDescription;
    const featuredImage = blog.featuredImage?.trim();
    const image = featuredImage ? this.normalizeImageUrl(featuredImage) : this.defaultImage;
    const modifiedTime = blog.updatedAt;
    const publishedTime = blog.publishedAt || blog.createdAt;

    this.title.setTitle(title);
    this.updateOrCreateMetaTag('name', 'description', description);
    this.updateOrCreateMetaTag('name', 'author', this.author);
    this.updateOrCreateMetaTag('name', 'keywords', this.generateKeywords(blog));

    this.setSocialMeta({
      type: 'article',
      title,
      description,
      url,
      image,
      imageAlt: title,
      publishedTime,
      modifiedTime,
      section: blog.category,
    });
    this.updateOrCreateLinkTag('canonical', url);
  }

  /**
   * Sets fallback meta tags when a blog post cannot be loaded.
   * This ensures social platforms show something useful instead of default home page tags.
   */
  setBlogSlugFallbackMetaTags(slug: string): void {
    const readableTitle = this.slugToReadableTitle(slug);
    const title = `${readableTitle} - Kapil Garg`;
    const url = `${this.baseUrl}/blogs/${slug}`;
    const description = `Read "${readableTitle}" by Kapil Garg - Senior Java Backend Engineer sharing insights on technology, career, and software development.`;
    this.title.setTitle(title);
    this.updateOrCreateMetaTag('name', 'description', description);
    this.updateOrCreateMetaTag('name', 'author', this.author);
    this.updateOrCreateMetaTag('name', 'keywords', this.generateFallbackKeywords(readableTitle));
    this.setSocialMeta({
      type: 'article',
      title,
      description,
      url,
      image: this.defaultImage,
      imageAlt: title,
      author: this.author,
    });
    this.updateOrCreateLinkTag('canonical', url);
  }

  /**
   * Converts a URL slug to a readable title.
   */
  private slugToReadableTitle(slug: string): string {
    return slug
      .split('-')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  setBlogsListingMetaTags(): void {
    const title = 'Blogs - Kapil Garg';
    const url = `${this.baseUrl}/blogs`;
    const description =
      'Read my thoughts, insights, and experiences from my journey in technology, life, and career. Technical tutorials, career advice, and personal stories.';
    this.title.setTitle(title);
    this.updateOrCreateMetaTag('name', 'description', description);
    this.setSocialMeta({
      type: 'website',
      title,
      description,
      url,
      image: this.defaultImage,
      imageAlt: title,
    });
    this.updateOrCreateLinkTag('canonical', url);
  }

  setExperienceMetaTags(): void {
    const title = 'Experience - Kapil Garg';
    const url = `${this.baseUrl}/experience`;
    const description =
      "My professional journey and the organizations I've had the privilege to work with. Explore my work experience, achievements, and the technologies I've worked with.";
    this.title.setTitle(title);
    this.updateOrCreateMetaTag('name', 'description', description);
    this.updateOrCreateMetaTag('property', 'og:type', 'website');
    this.updateOrCreateMetaTag('property', 'og:title', title);
    this.updateOrCreateMetaTag('property', 'og:description', description);
    this.updateOrCreateMetaTag('property', 'og:url', url);
    this.updateOrCreateMetaTag('property', 'og:image', this.defaultImage);
    this.updateOrCreateMetaTag('property', 'og:image:width', '1200');
    this.updateOrCreateMetaTag('property', 'og:image:height', '630');
    this.updateOrCreateMetaTag('property', 'og:image:alt', title);
    this.updateOrCreateMetaTag('name', 'twitter:card', 'summary_large_image');
    this.updateOrCreateMetaTag('name', 'twitter:title', title);
    this.updateOrCreateMetaTag('name', 'twitter:description', description);
    this.updateOrCreateMetaTag('name', 'twitter:image', this.defaultImage);
    this.updateOrCreateLinkTag('canonical', url);
  }

  setProjectsMetaTags(): void {
    const title = 'Projects - Kapil Garg';
    const url = `${this.baseUrl}/projects`;
    const description =
      "A collection of projects I've worked on, showcasing my skills and experience in software development. Explore my portfolio of applications and solutions.";
    this.title.setTitle(title);
    this.updateOrCreateMetaTag('name', 'description', description);
    this.setSocialMeta({
      type: 'website',
      title,
      description,
      url,
      image: this.defaultImage,
      imageAlt: title,
    });
    this.updateOrCreateLinkTag('canonical', url);
  }

  setProjectDetailMetaTags(project: Project): void {
    const title = `${project.title} - Project | Kapil Garg`;
    const projectUrl = `${this.baseUrl}/projects/${project.id}`;
    const description =
      project.shortDescription ||
      'Detailed case study of this project, including architecture decisions and implementation impact.';
    const image = project.featuredImage?.trim()
      ? this.normalizeImageUrl(project.featuredImage)
      : this.defaultImage;
    this.title.setTitle(title);
    this.updateOrCreateMetaTag('name', 'description', description);
    this.setSocialMeta({
      type: 'website',
      title,
      description,
      url: projectUrl,
      image,
      imageAlt: project.title,
    });
    this.updateOrCreateLinkTag('canonical', projectUrl);
  }

  setEducationMetaTags(): void {
    const title = 'Education - Kapil Garg';
    const url = `${this.baseUrl}/education`;
    const description =
      'My academic journey and professional degrees. Explore my educational background and qualifications.';
    this.title.setTitle(title);
    this.updateOrCreateMetaTag('name', 'description', description);
    this.setSocialMeta({
      type: 'website',
      title,
      description,
      url,
      image: this.defaultImage,
      imageAlt: title,
    });
    this.updateOrCreateLinkTag('canonical', url);
  }

  setCertificationsMetaTags(): void {
    const title = 'Certifications - Kapil Garg';
    const url = `${this.baseUrl}/certifications`;
    const description =
      "Professional certifications and courses I've completed. Explore my continuous learning journey and professional development achievements.";
    this.title.setTitle(title);
    this.updateOrCreateMetaTag('name', 'description', description);
    this.setSocialMeta({
      type: 'website',
      title,
      description,
      url,
      image: this.defaultImage,
      imageAlt: title,
    });
    this.updateOrCreateLinkTag('canonical', url);
  }

  setContactMetaTags(): void {
    const title = 'Contact - Kapil Garg';
    const url = `${this.baseUrl}/contact`;
    const description =
      "Get in touch with me for collaborations, opportunities, or just to say hello. Send me a message and I'll respond as soon as possible.";
    this.title.setTitle(title);
    this.updateOrCreateMetaTag('name', 'description', description);
    this.setSocialMeta({
      type: 'website',
      title,
      description,
      url,
      image: this.defaultImage,
      imageAlt: title,
    });
    this.updateOrCreateLinkTag('canonical', url);
  }

  setSkillsMetaTags(): void {
    const title = 'Skills - Kapil Garg';
    const url = `${this.baseUrl}/skills`;
    const description =
      'A comprehensive overview of my technical skills, including programming languages, frameworks, tools, and technologies I work with to build modern applications.';
    this.title.setTitle(title);
    this.updateOrCreateMetaTag('name', 'description', description);
    this.setSocialMeta({
      type: 'website',
      title,
      description,
      url,
      image: this.defaultImage,
      imageAlt: title,
    });
    this.updateOrCreateLinkTag('canonical', url);
  }

  setDefaultMetaTags(): void {
    this.title.setTitle(this.defaultTitle);
    this.updateOrCreateMetaTag('name', 'description', this.defaultDescription);
    this.setSocialMeta({
      type: 'website',
      title: this.defaultTitle,
      description: this.defaultDescription,
      url: this.baseUrl,
      image: this.defaultImage,
      imageAlt: this.defaultTitle,
    });
  }

  private setSocialMeta(params: {
    type: 'article' | 'website';
    title: string;
    description: string;
    url: string;
    image: string;
    imageAlt: string;
    publishedTime?: string;
    modifiedTime?: string;
    section?: string;
    author?: string;
  }): void {
    const {
      type,
      title,
      description,
      url,
      image,
      imageAlt,
      publishedTime,
      modifiedTime,
      section,
      author,
    } = params;
    // Open Graph
    this.updateOrCreateMetaTag('property', 'og:type', type);
    this.updateOrCreateMetaTag('property', 'og:title', title);
    this.updateOrCreateMetaTag('property', 'og:description', description);
    this.updateOrCreateMetaTag('property', 'og:image', image);
    this.updateOrCreateMetaTag('property', 'og:image:width', '1200');
    this.updateOrCreateMetaTag('property', 'og:image:height', '630');
    this.updateOrCreateMetaTag('property', 'og:image:alt', imageAlt);
    this.updateOrCreateMetaTag('property', 'og:image:type', this.getImageType(image));
    this.updateOrCreateMetaTag('property', 'og:url', url);
    this.updateOrCreateMetaTag('property', 'og:site_name', 'Kapil Garg');
    this.updateOrCreateMetaTag('property', 'og:locale', 'en_US');
    // Article-specific (optional)
    if (type === 'article') {
      if (publishedTime) {
        this.updateOrCreateMetaTag('property', 'article:published_time', publishedTime);
      }
      if (modifiedTime) {
        this.updateOrCreateMetaTag('property', 'article:modified_time', modifiedTime);
      }
      if (section) {
        this.updateOrCreateMetaTag('property', 'article:section', section);
      }
      if (author) {
        this.updateOrCreateMetaTag('property', 'article:author', author);
      }
    }
    // Twitter Cards (uses 'name' attribute per Twitter specification)
    this.updateOrCreateMetaTag('name', 'twitter:card', 'summary_large_image');
    this.updateOrCreateMetaTag('name', 'twitter:title', title);
    this.updateOrCreateMetaTag('name', 'twitter:description', description);
    this.updateOrCreateMetaTag('name', 'twitter:image', image);
    this.updateOrCreateMetaTag('name', 'twitter:site', '@KappilGarg');
    this.updateOrCreateMetaTag('name', 'twitter:creator', '@KappilGarg');
  }

  private updateOrCreateMetaTag(
    attribute: 'name' | 'property',
    selector: string,
    content: string,
  ): void {
    const existingTag = this.meta.getTag(`${attribute}="${selector}"`);
    if (existingTag) {
      this.meta.updateTag({ [attribute]: selector, content });
    } else {
      this.meta.addTag({ [attribute]: selector, content });
    }
  }

  private updateOrCreateLinkTag(rel: string, href: string): void {
    const linkTag = this.document.querySelector(`link[rel="${rel}"]`) as HTMLLinkElement | null;
    if (linkTag) {
      linkTag.setAttribute('href', href);
    } else {
      const newLinkTag = this.document.createElement('link');
      newLinkTag.setAttribute('rel', rel);
      newLinkTag.setAttribute('href', href);
      this.document.head.appendChild(newLinkTag);
    }
  }

  private generateKeywords(blog: Blog): string {
    const baseKeywords =
      'Kapil Garg, Java Developer, Full Stack Developer, Spring Boot, Angular, Blog';
    const categoryKeywords = blog.category ? `${blog.category.toLowerCase()}, ` : '';
    return `${categoryKeywords}${baseKeywords}`;
  }

  private generateFallbackKeywords(readableTitle: string): string {
    const baseKeywords =
      'Kapil Garg, Java Developer, Full Stack Developer, Spring Boot, Angular, Blog';
    return `${readableTitle}, ${baseKeywords}`;
  }

  private getImageType(imageUrl: string): string {
    const sanitizedUrl = imageUrl.split('?')[0];
    const extension = sanitizedUrl.split('.').pop()?.toLowerCase() || 'png';
    const typeMap: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      gif: 'image/gif',
      webp: 'image/webp',
      svg: 'image/svg+xml',
    };
    return typeMap[extension] || 'image/png';
  }

  /**
   * Normalizes image URL to ensure it's always absolute for social media crawlers.
   * Handles relative paths, absolute paths, and already absolute URLs.
   */
  private normalizeImageUrl(imageUrl: string): string {
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return imageUrl;
    }
    if (imageUrl.startsWith('/')) {
      return `${this.baseUrl}${imageUrl}`;
    }
    return `${this.baseUrl}/${imageUrl}`;
  }
}
