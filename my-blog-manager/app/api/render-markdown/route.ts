import { NextRequest, NextResponse } from 'next/server';
import { renderMarkdown } from '../../../lib/renderMarkdown.mjs';

function preprocessMarkdown(raw: string): string {
  // Keep exact parity with app/posts/[slug]/page.tsx & app/chatter/[slug]/page.tsx
  let content = raw.replace(/^(\s*\d+)\.([^ \n])/gm, '$1. $2');
  content = content.replace(/\r\n/g, '\n').replace(/^[ \t]+$/gm, '');

  const blocks = content.split(/(```[\s\S]*?```)/g);
  return blocks
    .map((block, index) => {
      if (index % 2 === 1) return block;
      return block.replace(/\n{3,}/g, (match) => {
        const brCount = match.length - 2;
        return '\n\n' + '<br/>'.repeat(brCount) + '\n\n';
      });
    })
    .join('');
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const markdown = typeof body?.markdown === 'string' ? body.markdown : '';
    const html = await renderMarkdown(preprocessMarkdown(markdown));
    return NextResponse.json({ success: true, html });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || 'Markdown 渲染失败' },
      { status: 500 },
    );
  }
}
