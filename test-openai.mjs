import dotenv from 'dotenv';
dotenv.config({ override: true });
import OpenAI from 'openai';

const openai = new OpenAI();

try {
  const r = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: 'say ok' }]
  });
  console.log('OK ->', r.choices[0].message.content);
} catch (e) {
  console.error('FAILED ->', e.status, e.code, e.message);
}
