import dotenv from 'dotenv';
dotenv.config({ override: true });
console.log('prefix:', (process.env.OPENAI_API_KEY||'').slice(0,3));
console.log('length:', (process.env.OPENAI_API_KEY||'').length);
