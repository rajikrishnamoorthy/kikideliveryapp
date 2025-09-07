import { Cake } from '../types';
import { mockCakes } from './mockData';

export interface RecommendationSection {
  id: string;
  title: string;
  subtitle?: string;
  cakes: Cake[];
  type: 'you_might_like' | 'occasion_based' | 'trending' | 'similar';
  explanation: string;
}

// Static recommendation data based on different criteria
export class RecommendationService {
  // Get "You might like" recommendations based on static preferences
  static getYouMightLikeRecommendations(): RecommendationSection {
    // Static selection of popular cakes
    const recommendedCakes = [
      mockCakes[0], // Chocolate Truffle Cake
      mockCakes[3], // Red Velvet Cake
      mockCakes[7], // Strawberry Shortcake
    ];

    return {
      id: 'you_might_like',
      title: 'You Might Like',
      subtitle: 'Based on popular choices and ratings',
      cakes: recommendedCakes,
      type: 'you_might_like',
      explanation: 'These cakes are recommended based on high ratings and popularity among customers with similar preferences.',
    };
  }

  // Get occasion-based recommendations
  static getOccasionBasedRecommendations(occasion?: string): RecommendationSection[] {
    const occasions = [
      {
        id: 'birthday',
        title: 'Perfect for Birthdays',
        subtitle: 'Colorful and festive cakes that make birthdays special',
        cakes: [mockCakes[3], mockCakes[7], mockCakes[0]], // Red Velvet, Strawberry, Chocolate
        explanation: 'These vibrant and delicious cakes are perfect for birthday celebrations.',
      },
      {
        id: 'anniversary',
        title: 'Anniversary Specials',
        subtitle: 'Romantic and elegant cakes for your special day',
        cakes: [mockCakes[4], mockCakes[3], mockCakes[1]], // Black Forest, Red Velvet, Vanilla
        explanation: 'Elegant and romantic cakes that make your anniversary memorable.',
      },
      {
        id: 'kids',
        title: 'Kids Favorites',
        subtitle: 'Fun and colorful cakes that kids absolutely love',
        cakes: [mockCakes[1], mockCakes[7], mockCakes[0]], // Vanilla, Strawberry, Chocolate
        explanation: 'Sweet and colorful cakes that are perfect for children and safe for young ones.',
      },
    ];

    if (occasion) {
      const specificOccasion = occasions.find(occ => occ.id === occasion);
      return specificOccasion ? [this.formatOccasionSection(specificOccasion)] : [];
    }

    return occasions.map(occ => this.formatOccasionSection(occ));
  }

  // Get trending recommendations
  static getTrendingRecommendations(): RecommendationSection {
    // Static selection based on high ratings and review counts
    const trendingCakes = mockCakes
      .filter(cake => cake.rating >= 4.5)
      .sort((a, b) => b.reviewCount - a.reviewCount)
      .slice(0, 4);

    return {
      id: 'trending',
      title: 'Trending Now',
      subtitle: 'Most popular cakes this week',
      cakes: trendingCakes,
      type: 'trending',
      explanation: 'These cakes are currently trending based on customer orders and high ratings.',
    };
  }

  // Get dietary-specific recommendations
  static getDietaryRecommendations(dietaryPreferences: string[]): RecommendationSection[] {
    const sections: RecommendationSection[] = [];

    if (dietaryPreferences.includes('vegan')) {
      const veganCakes = mockCakes.filter(cake => 
        cake.dietaryTags.includes('vegan')
      );
      
      if (veganCakes.length > 0) {
        sections.push({
          id: 'vegan',
          title: 'Vegan Delights',
          subtitle: 'Delicious plant-based cakes just for you',
          cakes: veganCakes,
          type: 'similar',
          explanation: 'These vegan cakes are made without any animal products while maintaining great taste.',
        });
      }
    }

    if (dietaryPreferences.includes('eggless')) {
      const egglessCakes = mockCakes.filter(cake => 
        cake.dietaryTags.includes('eggless')
      );
      
      if (egglessCakes.length > 0) {
        sections.push({
          id: 'eggless',
          title: 'Eggless Options',
          subtitle: 'Delicious cakes made without eggs',
          cakes: egglessCakes,
          type: 'similar',
          explanation: 'These eggless cakes are perfect for those who prefer or need to avoid eggs.',
        });
      }
    }

    if (dietaryPreferences.includes('gluten-free')) {
      const glutenFreeCakes = mockCakes.filter(cake => 
        cake.dietaryTags.includes('gluten-free')
      );
      
      if (glutenFreeCakes.length > 0) {
        sections.push({
          id: 'gluten_free',
          title: 'Gluten-Free Treats',
          subtitle: 'Safe and delicious for gluten-sensitive customers',
          cakes: glutenFreeCakes,
          type: 'similar',
          explanation: 'These gluten-free cakes are specially made for those with gluten sensitivity or celiac disease.',
        });
      }
    }

    return sections;
  }

  // Get similar cakes based on a specific cake
  static getSimilarRecommendations(cake: Cake): RecommendationSection {
    const similarCakes = mockCakes
      .filter(c => 
        c.id !== cake.id && 
        (c.category === cake.category || 
         c.dietaryTags.some(tag => cake.dietaryTags.includes(tag)))
      )
      .slice(0, 3);

    return {
      id: 'similar',
      title: 'Similar Cakes',
      subtitle: `More cakes like ${cake.name}`,
      cakes: similarCakes,
      type: 'similar',
      explanation: `These cakes share similar flavors, ingredients, or dietary properties with ${cake.name}.`,
    };
  }

  // Get all recommendations for home screen
  static getHomeRecommendations(userPreferences?: string[]): RecommendationSection[] {
    const sections: RecommendationSection[] = [];

    // Add "You might like" section
    sections.push(this.getYouMightLikeRecommendations());

    // Add trending section
    sections.push(this.getTrendingRecommendations());

    // Add occasion-based sections (limit to 2 for home screen)
    const occasionSections = this.getOccasionBasedRecommendations();
    sections.push(...occasionSections.slice(0, 2));

    // Add dietary recommendations if user has preferences
    if (userPreferences && userPreferences.length > 0) {
      const dietarySections = this.getDietaryRecommendations(userPreferences);
      sections.push(...dietarySections.slice(0, 1)); // Add only one dietary section for home
    }

    return sections;
  }

  private static formatOccasionSection(occasion: any): RecommendationSection {
    return {
      id: occasion.id,
      title: occasion.title,
      subtitle: occasion.subtitle,
      cakes: occasion.cakes,
      type: 'occasion_based',
      explanation: occasion.explanation,
    };
  }
}