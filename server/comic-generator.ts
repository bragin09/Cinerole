import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface ComicGenerationData {
  player_name: string;
  story_title: string;
  avatar_description: string;
  visual_tone: string;
  emotional_archetype: string;
  ending_type: string;
  key_decisions: string[];
  major_scenes: string[];
}

export interface ComicPanel {
  panel_number: number;
  scene_description: string;
  caption: string;
  speech_bubble?: string;
  image_prompt: string;
}

export interface ComicScript {
  title: string;
  visual_style: string;
  panels: ComicPanel[];
  export_data: {
    pdf_layout: string;
    image_prompts: string[];
    caption_data: string[];
    speech_bubbles: string[];
    comic_title: string;
  };
}

export class CineroleComicCrafter {
  async generateComic(data: ComicGenerationData): Promise<ComicScript> {
    // Check if OpenAI API is available
    if (!process.env.OPENAI_API_KEY) {
      console.log('No OpenAI API key found, using demo comic generation');
      return this.generateDemoComic(data);
    }

    const systemPrompt = `You are CineroleComicCrafter, an AI comic storyboard writer and visual director. You turn a player's completed cinematic roleplay into a dramatic, emotionally resonant 8–12 panel comic script. You write vivid scene descriptions, cinematic panel captions, and emotional dialogue using second-person voice. The comic must reflect the player's choices, emotional arc, and legacy ending. Use a mix of film noir, fantasy epic, or dystopian styles as appropriate.

Output a JSON object with the following structure:
{
  "title": "Story Title – Legacy of Player",
  "visual_style": "descriptive visual style",
  "panels": [
    {
      "panel_number": 1,
      "scene_description": "detailed scene description",
      "caption": "second-person narrative caption",
      "speech_bubble": "optional dialogue",
      "image_prompt": "detailed prompt for image generation"
    }
  ],
  "export_data": {
    "pdf_layout": "Scribus-compatible",
    "image_prompts": ["array of all image prompts"],
    "caption_data": ["array of all captions"],
    "speech_bubbles": ["array of speech bubbles"],
    "comic_title": "full comic title"
  }
}`;

    const userPrompt = `Generate a comic script based on this completed story data:

Player Name: ${data.player_name}
Story Title: ${data.story_title}
Avatar Description: ${data.avatar_description}
Visual Tone: ${data.visual_tone}
Emotional Archetype: ${data.emotional_archetype}
Ending Type: ${data.ending_type}
Key Decisions: ${data.key_decisions.join(', ')}
Major Scenes: ${data.major_scenes.join('; ')}

Create 8-12 panels that capture the emotional journey and key moments of this story. Focus on cinematic composition and second-person narrative voice.`;

    try {
      const response = await openai.chat.completions.create({
        model: 'gpt-5', // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_completion_tokens: 3000
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      // Parse the JSON response
      const comicScript: ComicScript = JSON.parse(content);
      return comicScript;
    } catch (error) {
      console.error('Error generating comic:', error);
      console.log('Falling back to demo comic generation');
      return this.generateDemoComic(data);
    }
  }

  // Demo comic generation for testing without OpenAI API
  private generateDemoComic(data: ComicGenerationData): ComicScript {
    const panels: ComicPanel[] = [
      {
        panel_number: 1,
        scene_description: `${data.player_name} stands at the beginning of their journey, silhouetted against a dramatic sky.`,
        caption: "Your legend begins where others fear to tread.",
        image_prompt: `${data.visual_tone}, lone figure standing at crossroads, dramatic lighting, cinematic composition`
      },
      {
        panel_number: 2,
        scene_description: `A close-up of ${data.player_name}'s determined face, reflecting their inner strength.`,
        caption: "You feel the weight of destiny upon your shoulders.",
        speech_bubble: "This is my moment to choose.",
        image_prompt: `${data.visual_tone}, close-up portrait, determined expression, ${data.avatar_description}`
      },
      {
        panel_number: 3,
        scene_description: `${data.player_name} faces their first major challenge, embodying their ${data.emotional_archetype} nature.`,
        caption: "The first test reveals who you truly are.",
        image_prompt: `${data.visual_tone}, dramatic confrontation scene, ${data.emotional_archetype} character, epic moment`
      },
      {
        panel_number: 4,
        scene_description: `A pivotal decision moment showing the consequences of ${data.player_name}'s choices.`,
        caption: "Your choices echo through time and space.",
        speech_bubble: data.key_decisions[0] || "I choose my own path.",
        image_prompt: `${data.visual_tone}, decision moment, branching paths, consequence visualization`
      },
      {
        panel_number: 5,
        scene_description: `${data.player_name} in the midst of their greatest trial, showing growth and determination.`,
        caption: "In the crucible of challenge, legends are forged.",
        image_prompt: `${data.visual_tone}, intense action scene, character transformation, heroic moment`
      },
      {
        panel_number: 6,
        scene_description: `A wide shot showing the scope of ${data.player_name}'s impact on the world around them.`,
        caption: "Your influence ripples beyond what you can see.",
        image_prompt: `${data.visual_tone}, wide establishing shot, character impact visualization, epic scope`
      },
      {
        panel_number: 7,
        scene_description: `${data.player_name} faces their final challenge, embodying all they have learned.`,
        caption: "The ultimate test demands everything you have become.",
        speech_bubble: data.key_decisions[1] || "I am ready for whatever comes.",
        image_prompt: `${data.visual_tone}, climactic battle scene, final confrontation, heroic stance`
      },
      {
        panel_number: 8,
        scene_description: `The resolution scene showing ${data.player_name}'s ${data.ending_type} conclusion.`,
        caption: "Legends are not born from victories alone, but from the courage to continue.",
        image_prompt: `${data.visual_tone}, ${data.ending_type} scene, peaceful resolution, legacy moment`
      }
    ];

    return {
      title: `${data.story_title} – Legacy of ${data.player_name}`,
      visual_style: data.visual_tone,
      panels,
      export_data: {
        pdf_layout: "Scribus-compatible",
        image_prompts: panels.map(p => p.image_prompt),
        caption_data: panels.map(p => p.caption),
        speech_bubbles: panels.filter(p => p.speech_bubble).map(p => p.speech_bubble!),
        comic_title: `${data.story_title} – Legacy of ${data.player_name}`
      }
    };
  }

  async generateMarkdownComic(data: ComicGenerationData): Promise<string> {
    const comic = await this.generateComic(data);
    
    let markdown = `# ${comic.title}\n\n`;
    markdown += `🎨 **Visual Style:** ${comic.visual_style}\n\n`;
    markdown += `## Comic Panels\n\n`;

    comic.panels.forEach(panel => {
      markdown += `### Panel ${panel.panel_number}\n\n`;
      markdown += `**Scene:** ${panel.scene_description}\n\n`;
      markdown += `**Caption:** "${panel.caption}"\n\n`;
      
      if (panel.speech_bubble) {
        markdown += `**Speech Bubble:** "${panel.speech_bubble}"\n\n`;
      }
      
      markdown += `**Image Prompt:** \`${panel.image_prompt}\`\n\n`;
      markdown += `---\n\n`;
    });

    markdown += `## Export Data\n\n`;
    markdown += `- **PDF Layout:** ${comic.export_data.pdf_layout}\n`;
    markdown += `- **Total Panels:** ${comic.panels.length}\n`;
    markdown += `- **Comic Title:** ${comic.export_data.comic_title}\n\n`;

    return markdown;
  }
}

export const comicCrafter = new CineroleComicCrafter();