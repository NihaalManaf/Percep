const axios = require('axios');

class AIService {
  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY;
    this.baseURL = 'https://api.openai.com/v1';
  }

  async processRequirement(originalText) {
    try {
      if (!this.apiKey) {
        // Fallback processing if no API key
        return this.fallbackRequirementProcessing(originalText);
      }

      const response = await axios.post(
        `${this.baseURL}/chat/completions`,
        {
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: `You are an AI assistant that helps process product requirements for developers. 
              Your task is to take a requirement written by a non-technical stakeholder and convert it into 
              clear, actionable technical requirements that developers can understand and implement.
              
              Guidelines:
              - Break down complex requirements into smaller, specific tasks
              - Identify technical components and features needed
              - Suggest implementation approaches where appropriate
              - Keep the language clear and technical but accessible
              - Prioritize the most important aspects
              - Include acceptance criteria if possible`
            },
            {
              role: 'user',
              content: `Please process this requirement: "${originalText}"`
            }
          ],
          max_tokens: 500,
          temperature: 0.7
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data.choices[0].message.content.trim();
    } catch (error) {
      console.error('AI requirement processing error:', error);
      return this.fallbackRequirementProcessing(originalText);
    }
  }

  async processCommitMessage(commitMessage) {
    try {
      if (!this.apiKey) {
        // Fallback processing if no API key
        return this.fallbackCommitProcessing(commitMessage);
      }

      const response = await axios.post(
        `${this.baseURL}/chat/completions`,
        {
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: `You are an AI assistant that helps translate technical commit messages into 
              non-technical language for stakeholders. Your task is to take a developer's commit message 
              and explain what was accomplished in business terms that non-technical stakeholders can understand.
              
              Guidelines:
              - Focus on what functionality was added, fixed, or improved
              - Explain the business value or user impact
              - Avoid technical jargon and implementation details
              - Keep it concise but informative
              - Use positive, achievement-focused language`
            },
            {
              role: 'user',
              content: `Please translate this commit message for stakeholders: "${commitMessage}"`
            }
          ],
          max_tokens: 200,
          temperature: 0.7
        },
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      return response.data.choices[0].message.content.trim();
    } catch (error) {
      console.error('AI commit processing error:', error);
      return this.fallbackCommitProcessing(commitMessage);
    }
  }

  fallbackRequirementProcessing(originalText) {
    // Simple fallback processing without AI
    const processed = originalText
      .split('.')
      .map(sentence => sentence.trim())
      .filter(sentence => sentence.length > 0)
      .map(sentence => {
        // Add some basic structure
        if (sentence.toLowerCase().includes('user') || sentence.toLowerCase().includes('customer')) {
          return `• User Story: ${sentence}`;
        } else if (sentence.toLowerCase().includes('should') || sentence.toLowerCase().includes('must')) {
          return `• Requirement: ${sentence}`;
        } else {
          return `• Feature: ${sentence}`;
        }
      })
      .join('\n');

    return processed || originalText;
  }

  fallbackCommitProcessing(commitMessage) {
    // Simple fallback processing without AI
    const lowerMessage = commitMessage.toLowerCase();
    
    if (lowerMessage.includes('fix') || lowerMessage.includes('bug')) {
      return `Fixed an issue: ${commitMessage}`;
    } else if (lowerMessage.includes('add') || lowerMessage.includes('new')) {
      return `Added new functionality: ${commitMessage}`;
    } else if (lowerMessage.includes('update') || lowerMessage.includes('improve')) {
      return `Improved existing feature: ${commitMessage}`;
    } else if (lowerMessage.includes('refactor') || lowerMessage.includes('clean')) {
      return `Code improvements: ${commitMessage}`;
    } else {
      return `Development progress: ${commitMessage}`;
    }
  }
}

module.exports = new AIService();