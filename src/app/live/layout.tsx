import type {Metadata} from 'next';
import './live.css';
export const metadata:Metadata={title:'Modo Live',description:'Panel para transmitir Astrolunia en vivo.'};
export default function LiveLayout({children}:{children:React.ReactNode}){return children;}
