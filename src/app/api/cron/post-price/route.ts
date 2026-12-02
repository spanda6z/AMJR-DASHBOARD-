import {NextResponse} from 'next/server';
export const runtime='nodejs';
export async function GET(){return NextResponse.json({ok:false,mode:'manual-approval-only',message:'Automatic X posting is disabled. Review and approve drafts in the dashboard, then publish manually.'},{status:410})}
