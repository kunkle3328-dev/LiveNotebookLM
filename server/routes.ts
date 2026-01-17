import type { Express } from "express";
import { createServer, type Server } from "node:http";
import Anthropic from "@anthropic-ai/sdk";
import { db } from "./db";
import { documents, chatMessages, podcasts } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

const anthropic = new Anthropic({
  apiKey: process.env.AI_INTEGRATIONS_ANTHROPIC_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_ANTHROPIC_BASE_URL,
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Documents API
  app.get("/api/documents", async (req, res) => {
    try {
      const docs = await db.select().from(documents).orderBy(desc(documents.createdAt));
      res.json(docs);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ error: "Failed to fetch documents" });
    }
  });

  app.post("/api/documents", async (req, res) => {
    try {
      const { name, content, fileType, fileSize } = req.body;
      
      const [doc] = await db.insert(documents).values({
        name,
        content,
        fileType,
        fileSize,
      }).returning();
      
      res.status(201).json(doc);
    } catch (error) {
      console.error("Error creating document:", error);
      res.status(500).json({ error: "Failed to create document" });
    }
  });

  app.delete("/api/documents/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await db.delete(documents).where(eq(documents.id, id));
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ error: "Failed to delete document" });
    }
  });

  // Chat API
  app.get("/api/chat/messages", async (req, res) => {
    try {
      const msgs = await db.select().from(chatMessages).orderBy(chatMessages.createdAt);
      res.json(msgs);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ error: "Failed to fetch messages" });
    }
  });

  app.post("/api/chat/send", async (req, res) => {
    try {
      const { content } = req.body;
      
      // Save user message
      await db.insert(chatMessages).values({
        role: "user",
        content,
      });

      // Get all documents for context
      const docs = await db.select().from(documents);
      const documentContext = docs.map(d => {
        // For text files, use content directly. For others, note it's base64
        if (d.fileType === "txt") {
          return `Document: ${d.name}\n${d.content}`;
        }
        return `Document: ${d.name} (${d.fileType} file - content available)`;
      }).join("\n\n---\n\n");

      // Get chat history
      const history = await db.select().from(chatMessages).orderBy(chatMessages.createdAt);
      const chatHistory = history.map(m => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

      // Get AI response
      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-5",
        max_tokens: 2048,
        system: `You are a helpful AI assistant for NotebookLM, a document analysis app. You help users understand and analyze their uploaded documents. Be concise but thorough in your responses.

Here are the user's documents for context:
${documentContext}

Answer questions based on the content of these documents. If a question cannot be answered from the documents, say so politely.`,
        messages: chatHistory,
      });

      const responseContent = message.content[0];
      const responseText = responseContent.type === "text" ? responseContent.text : "";

      // Save assistant response
      const [savedMessage] = await db.insert(chatMessages).values({
        role: "assistant",
        content: responseText,
      }).returning();

      res.json(savedMessage);
    } catch (error) {
      console.error("Error sending message:", error);
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  app.delete("/api/chat/clear", async (req, res) => {
    try {
      await db.delete(chatMessages);
      res.status(204).send();
    } catch (error) {
      console.error("Error clearing chat:", error);
      res.status(500).json({ error: "Failed to clear chat" });
    }
  });

  // Podcast API
  app.get("/api/podcast", async (req, res) => {
    try {
      const [podcast] = await db.select().from(podcasts).orderBy(desc(podcasts.createdAt)).limit(1);
      res.json(podcast || null);
    } catch (error) {
      console.error("Error fetching podcast:", error);
      res.status(500).json({ error: "Failed to fetch podcast" });
    }
  });

  app.post("/api/podcast/generate", async (req, res) => {
    try {
      // Get all documents
      const docs = await db.select().from(documents);
      
      if (docs.length === 0) {
        return res.status(400).json({ error: "No documents to generate podcast from" });
      }

      const documentContent = docs.map(d => {
        if (d.fileType === "txt") {
          return `Document: ${d.name}\n${d.content}`;
        }
        return `Document: ${d.name} (${d.fileType} file)`;
      }).join("\n\n---\n\n");

      // Generate podcast script
      const message = await anthropic.messages.create({
        model: "claude-sonnet-4-5",
        max_tokens: 4096,
        system: `You are a podcast script writer. Create an engaging, conversational podcast script between two hosts named Alex and Sam. They are discussing the content from the user's documents.

Rules:
1. Make it natural and conversational
2. Include insights, questions, and interesting observations
3. Each line should start with "Alex:" or "Sam:"
4. Keep it engaging and educational
5. About 10-15 exchanges between hosts
6. Don't include any stage directions or descriptions, just dialogue`,
        messages: [
          {
            role: "user",
            content: `Create a podcast script discussing these documents:\n\n${documentContent}`,
          },
        ],
      });

      const transcriptContent = message.content[0];
      const transcript = transcriptContent.type === "text" ? transcriptContent.text : "";

      // Save podcast
      const [podcast] = await db.insert(podcasts).values({
        title: "Document Discussion",
        transcript,
      }).returning();

      res.json(podcast);
    } catch (error) {
      console.error("Error generating podcast:", error);
      res.status(500).json({ error: "Failed to generate podcast" });
    }
  });

  // Clear all data
  app.delete("/api/clear-all", async (req, res) => {
    try {
      await db.delete(chatMessages);
      await db.delete(podcasts);
      await db.delete(documents);
      res.status(204).send();
    } catch (error) {
      console.error("Error clearing data:", error);
      res.status(500).json({ error: "Failed to clear data" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
