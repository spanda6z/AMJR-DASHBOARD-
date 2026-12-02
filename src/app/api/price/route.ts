import {NextResponse} from 'next/server';
import {getAmjrMarket} from '@/lib';
export const runtime='nodejs';
export async function GET(){try{return NextResponse.json({ok:true,market:await getAmjrMarket(),asOf:new Date().toISOString()},{headers:{'Cache-Control':'no-store'}})}catch(e){return NextResponse.json({ok:false,error:e instanceof Error?e.message:'Unable to load verified market data'},{status:503})}}