'use client';
import LiveStage from '@/components/LiveStage';
import {useLive} from '@/lib/live-store';
export default function LiveScreen(){const state=useLive();return <main className="live-screen"><LiveStage state={state}/></main>;}
