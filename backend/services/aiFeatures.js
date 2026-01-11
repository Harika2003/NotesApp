import OpenAI from "openai";

const USE_REAL_AI = false; // Set to true when API key works

let openai = null;

if (USE_REAL_AI && process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

// 1. AI Auto-Summarization
export async function summarize(content) {
  if (!USE_REAL_AI) {
    return `📝 **Summary**

This note discusses key concepts that are important for understanding the topic. The main points include:

• Core concepts and definitions
• Practical applications and examples  
• Key relationships between ideas
• Important details to remember

**Key Takeaways:**
- Essential information has been captured
- Content is well-structured for learning
- Ready for further study or review`;
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "Summarize the following note clearly and concisely. Include key points and takeaways." },
      { role: "user", content }
    ],
  });

  return response.choices[0].message.content;
}

// 2. Smart Tagging
export async function generateTags(content) {
  if (!USE_REAL_AI) {
    const mockTags = ['React', 'JavaScript', 'Web Development', 'Learning'];
    return mockTags.filter(tag => 
      content.toLowerCase().includes(tag.toLowerCase())
    );
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "Generate 3-5 relevant tags for this note. Tags should be single words or short phrases, no hashtags." },
      { role: "user", content }
    ],
  });

  const tagsText = response.choices[0].message.content;
  return tagsText.split(',').map(tag => tag.trim());
}

// 3. AI Concept Explainer
export async function explainConcept(topic, difficulty = 'intermediate') {
  if (!USE_REAL_AI) {
    return `🧠 **Concept Explanation: ${topic}**

**Difficulty Level:** ${difficulty}

**Simple Explanation:**
${topic} is a fundamental concept that helps us understand how systems work. Think of it as building blocks that create larger structures.

**Step-by-Step Breakdown:**
1. **Understanding the Basics** - Start with the core idea
2. **How It Works** - The mechanism behind the concept  
3. **Practical Use** - Where you'll see this in real code
4. **Common Patterns** - Typical ways to implement it

**Example:**
\`\`\`javascript
// Simple implementation of ${topic}
const example = {
  name: "${topic}",
  purpose: "Demonstration",
  status: "Working"
};
\`\`\`

**Key Points to Remember:**
• ${topic} is essential for modern development
• Understanding this helps with more advanced topics
• Practice with different scenarios
• Connect theory with practical examples

This explanation should help you grasp both the concept and its application!`;
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: `Explain ${topic} for a ${difficulty} level student. Include simple explanation, step-by-step breakdown, and code example.` },
      { role: "user", content: `Explain ${topic}` }
    ],
  });

  return response.choices[0].message.content;
}

// 4. AI Flashcard Generator
export async function generateFlashcards(content) {
  if (!USE_REAL_AI) {
    return [
      {
        question: "What is the main concept discussed?",
        answer: "The core concept focuses on understanding system architecture and implementation patterns.",
        difficulty: "medium"
      },
      {
        question: "How would you apply this in practice?",
        answer: "By implementing the patterns in real projects and following best practices for scalability.",
        difficulty: "hard"
      }
    ];
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "Generate 3-5 flashcards from this content. Each flashcard should have a question, answer, and difficulty level (easy/medium/hard)." },
      { role: "user", content }
    ],
  });

  const flashcardsText = response.choices[0].message.content;
  // Parse the response into flashcard objects
  return parseFlashcards(flashcardsText);
}

// 5. AI Chat per Note
export async function chatWithNote(noteContent, question) {
  if (!USE_REAL_AI) {
    return `🤖 **AI Assistant Response**

Based on your note content, here's the answer to "${question}":

**Answer:**
The note discusses this topic in detail. The key points are:

• The main concept involves understanding the core principles
• Implementation requires attention to detail and best practices
• Real-world applications demonstrate the value of this approach

**Related Points from Your Note:**
- Check the section about practical examples
- Review the implementation details mentioned
- Consider the edge cases discussed

**Suggestion:**
Try implementing a small example to solidify your understanding. The note provides good guidance for this.

Would you like me to explain any specific part in more detail?`;
  }

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: "You are an AI assistant helping with a specific note. Answer questions based ONLY on the provided note content. If the information isn't in the note, say so clearly." },
      { role: "user", content: `Note content: ${noteContent}\n\nQuestion: ${question}` }
    ],
  });

  return response.choices[0].message.content;
}

// Helper function to parse flashcards from AI response
function parseFlashcards(flashcardsText) {
  // This is a simplified parser - in production, you'd want more robust parsing
  const lines = flashcardsText.split('\n').filter(line => line.trim());
  const flashcards = [];
  
  let currentFlashcard = {};
  
  for (const line of lines) {
    if (line.includes('Question:')) {
      if (Object.keys(currentFlashcard).length > 0) {
        flashcards.push(currentFlashcard);
      }
      currentFlashcard = { question: line.split('Question:')[1].trim() };
    } else if (line.includes('Answer:')) {
      currentFlashcard.answer = line.split('Answer:')[1].trim();
    } else if (line.includes('Difficulty:')) {
      currentFlashcard.difficulty = line.split('Difficulty:')[1].trim().toLowerCase();
    }
  }
  
  if (Object.keys(currentFlashcard).length > 0) {
    flashcards.push(currentFlashcard);
  }
  
  return flashcards;
}
