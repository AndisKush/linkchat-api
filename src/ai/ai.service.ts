import { Injectable, Logger } from '@nestjs/common';
// import { GoogleGenerativeAI } from '@google/generative-ai';
import { GoogleGenAI } from '@google/genai';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  // private genAI: GoogleGenerativeAI;
  private aiClient: GoogleGenAI;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (!apiKey) {
      this.logger.error('GEMINI_API_KEY não configurada!');
      return;
    }
    // this.genAI = new GoogleGenerativeAI(apiKey);
    this.aiClient = new GoogleGenAI({ apiKey });
  }

  async generateReply(prompt: string): Promise<string> {
    try {
      const response = await this.aiClient.models.generateContent({
        model: 'gemini-2.5-flash', // ou o modelo que quiser
        contents: [
          {
            parts: [{ text: prompt }],
            role: 'user',
          },
        ],
      });

      return String(response.text);
      /*
      const model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const result = await model.generateContent(prompt);
      const response = result.response;
      return response.text();
      */
    } catch (error) {
      this.logger.error(`Erro ao gerar resposta da IA: ${error.message}`);
      throw new Error('Falha ao comunicar com a IA');
    }
  }
}
