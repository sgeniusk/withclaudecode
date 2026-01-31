import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT = `당신은 전문적인 아웃라인 생성 AI입니다. 사용자의 요청에 맞는 체계적인 아웃라인을 JSON 형식으로 생성합니다.

반드시 아래 JSON 형식으로만 응답하세요 (다른 텍스트 없이):

{
  "text": "루트 제목",
  "children": [
    {
      "text": "1장 제목",
      "children": [
        { "text": "세부 항목 1", "children": [] },
        { "text": "세부 항목 2", "children": [] }
      ]
    }
  ]
}

규칙:
- 최상위 "text"는 전체 주제/제목
- 1단계 children은 대분류 (5~8개)
- 2단계 children은 중분류 (각 2~5개)
- 3단계 children은 소분류 (필요시)
- 내용은 한국어로 작성
- 각 항목은 간결하되 의미가 명확하게`;

interface TreeNode {
  text: string;
  children: TreeNode[];
}

function assignIds(node: TreeNode): Record<string, unknown> {
  const id = crypto.randomUUID();
  return {
    id,
    text: node.text,
    collapsed: false,
    children: (node.children || []).map((child: TreeNode) => assignIds(child)),
  };
}

export async function POST(request: NextRequest) {
  try {
    const { prompt, mode } = await request.json();

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: '프롬프트를 입력해주세요.' }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;

    if (!apiKey) {
      // Demo mode: return a structured outline without API
      const demoOutline = generateDemoOutline(prompt, mode);
      return NextResponse.json({ outline: assignIds(demoOutline) });
    }

    const userPrompt = buildUserPrompt(prompt, mode);

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.7,
        max_tokens: 4000,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('OpenAI API error:', errorData);
      return NextResponse.json(
        { error: 'AI 서비스에 문제가 발생했습니다. 잠시 후 다시 시도해주세요.' },
        { status: 502 }
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      return NextResponse.json({ error: 'AI 응답이 비어있습니다.' }, { status: 502 });
    }

    // Parse JSON from response (handle markdown code blocks)
    let jsonStr = content.trim();
    if (jsonStr.startsWith('```')) {
      jsonStr = jsonStr.replace(/```json?\n?/g, '').replace(/```$/g, '').trim();
    }

    const parsed = JSON.parse(jsonStr);
    const outline = assignIds(parsed);

    return NextResponse.json({ outline });
  } catch (error) {
    console.error('Generate error:', error);
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: 'AI 응답을 파싱할 수 없습니다. 다시 시도해주세요.' },
        { status: 502 }
      );
    }
    return NextResponse.json({ error: '서버 오류가 발생했습니다.' }, { status: 500 });
  }
}

function buildUserPrompt(input: string, mode: string): string {
  switch (mode) {
    case 'syllabus':
      return `다음 강의계획서/강의 주제에 대한 체계적인 수업 아웃라인을 만들어주세요:\n\n${input}`;
    case 'book':
      return `다음 책 제목에 대해 예상되는 목차를 아웃라인으로 만들어주세요:\n\n${input}`;
    case 'writing':
      return `다음 주제로 글을 쓸 때 필요한 목차/아웃라인을 만들어주세요:\n\n${input}`;
    case 'brainstorm':
      return `다음 주제에 대해 브레인스토밍하고 체계적인 아웃라인으로 정리해주세요:\n\n${input}`;
    default:
      return `다음 내용에 대한 아웃라인을 만들어주세요:\n\n${input}`;
  }
}

function generateDemoOutline(input: string, mode: string): TreeNode {
  const title = input.trim().substring(0, 50) || '새 아웃라인';

  if (mode === 'syllabus') {
    return {
      text: `${title} - 강의 아웃라인`,
      children: [
        {
          text: '1. 과목 소개 및 개요',
          children: [
            { text: '강의 목표와 학습 성과', children: [] },
            { text: '수업 진행 방식', children: [] },
            { text: '평가 기준', children: [] },
          ],
        },
        {
          text: '2. 기초 개념',
          children: [
            { text: '핵심 용어 정의', children: [] },
            { text: '기본 이론 소개', children: [] },
            { text: '역사적 배경', children: [] },
          ],
        },
        {
          text: '3. 핵심 이론',
          children: [
            { text: '주요 이론 1', children: [] },
            { text: '주요 이론 2', children: [] },
            { text: '이론간 비교 분석', children: [] },
          ],
        },
        {
          text: '4. 실습 및 응용',
          children: [
            { text: '사례 연구', children: [] },
            { text: '실습 프로젝트', children: [] },
            { text: '그룹 토론', children: [] },
          ],
        },
        {
          text: '5. 심화 학습',
          children: [
            { text: '고급 주제 탐구', children: [] },
            { text: '최신 연구 동향', children: [] },
          ],
        },
        {
          text: '6. 총정리 및 평가',
          children: [
            { text: '핵심 내용 요약', children: [] },
            { text: '기말 프로젝트', children: [] },
            { text: '향후 학습 방향', children: [] },
          ],
        },
      ],
    };
  }

  if (mode === 'book') {
    return {
      text: title,
      children: [
        {
          text: '서문',
          children: [
            { text: '이 책을 쓰게 된 계기', children: [] },
            { text: '독자에게 전하는 말', children: [] },
          ],
        },
        {
          text: 'Part 1: 기초 이해',
          children: [
            { text: '1장: 핵심 개념 소개', children: [] },
            { text: '2장: 역사와 배경', children: [] },
            { text: '3장: 기본 원리', children: [] },
          ],
        },
        {
          text: 'Part 2: 심화 탐구',
          children: [
            { text: '4장: 주요 이론과 관점', children: [] },
            { text: '5장: 사례 분석', children: [] },
            { text: '6장: 실전 적용', children: [] },
          ],
        },
        {
          text: 'Part 3: 확장과 응용',
          children: [
            { text: '7장: 다양한 분야와의 연결', children: [] },
            { text: '8장: 미래 전망', children: [] },
          ],
        },
        {
          text: '결론',
          children: [
            { text: '핵심 메시지 요약', children: [] },
            { text: '독자를 위한 실천 가이드', children: [] },
          ],
        },
      ],
    };
  }

  if (mode === 'writing') {
    return {
      text: title,
      children: [
        {
          text: '1. 서론',
          children: [
            { text: '주제 소개 및 문제 제기', children: [] },
            { text: '글의 목적과 범위', children: [] },
            { text: '핵심 논지 제시', children: [] },
          ],
        },
        {
          text: '2. 배경 및 현황',
          children: [
            { text: '관련 배경 지식', children: [] },
            { text: '현재 상황 분석', children: [] },
          ],
        },
        {
          text: '3. 본론 - 핵심 논의',
          children: [
            { text: '첫 번째 핵심 주장', children: [] },
            { text: '두 번째 핵심 주장', children: [] },
            { text: '세 번째 핵심 주장', children: [] },
          ],
        },
        {
          text: '4. 분석 및 논의',
          children: [
            { text: '다양한 관점 비교', children: [] },
            { text: '반론과 재반론', children: [] },
          ],
        },
        {
          text: '5. 결론',
          children: [
            { text: '핵심 내용 요약', children: [] },
            { text: '시사점 및 제언', children: [] },
            { text: '향후 과제', children: [] },
          ],
        },
      ],
    };
  }

  // brainstorm / default
  return {
    text: title,
    children: [
      {
        text: '핵심 아이디어',
        children: [
          { text: '주요 개념 1', children: [] },
          { text: '주요 개념 2', children: [] },
          { text: '주요 개념 3', children: [] },
        ],
      },
      {
        text: '관련 요소',
        children: [
          { text: '연관 주제 A', children: [] },
          { text: '연관 주제 B', children: [] },
        ],
      },
      {
        text: '실행 계획',
        children: [
          { text: '단기 목표', children: [] },
          { text: '중기 목표', children: [] },
          { text: '장기 목표', children: [] },
        ],
      },
      {
        text: '고려사항',
        children: [
          { text: '장점/기회', children: [] },
          { text: '단점/위험', children: [] },
          { text: '대안', children: [] },
        ],
      },
    ],
  };
}
