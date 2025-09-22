import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') || '0';
    const size = searchParams.get('size') || '4';
    
    const squashTmUrl = process.env.SQUASHTM_URL || 'https://demo.squashtest.org/squash';
    const token = process.env.SQUASHTM_TOKEN || '';
    
    const response = await fetch(
      `${squashTmUrl}/api/rest/latest/projects?page=${page}&size=${size}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`SquashTM API error: ${response.statusText}`);
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('SquashTM Projects API Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch projects' },
      { status: 500 }
    );
  }
}