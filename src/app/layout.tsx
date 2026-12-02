import type { Metadata } from 'next';
import './style.css';
export const metadata:Metadata={title:'AMJR | Market visibility',description:'AMJR market data and official chart links.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}