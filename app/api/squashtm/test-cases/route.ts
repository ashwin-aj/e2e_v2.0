import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') || '1';
    const size = searchParams.get('size') || '4';
    const fields = searchParams.get('fields') || 'name,reference,script,charter,session_duration';
    
    const squashTmUrl = process.env.SQUASHTM_URL || 'https://demo.squashtest.org/squash';
    const token = process.env.SQUASHTM_TOKEN || '';
    
    const response = await fetch(
      `${squashTmUrl}/api/rest/latest/test-cases?page=${page}&size=${size}&fields=${fields}`,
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
    return NextResponse.json({
      testCases: data._embedded?.testCases || [],
      total: data.page?.totalElements || 0,
      page: data.page || { number: 0, size: 10, totalElements: 0, totalPages: 0 }
    });
  } catch (error) {
    console.error('SquashTM Test Cases API Error:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch test cases',
        testCases: [],
        total: 0 
      },
      { status: 500 }
    );
  }
}