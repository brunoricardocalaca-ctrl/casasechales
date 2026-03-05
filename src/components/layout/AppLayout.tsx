import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Home, PlusSquare, LayoutDashboard, Video, HelpCircle, MessageSquare } from 'lucide-react';

export const AppLayout: React.FC = () => {
    const location = useLocation();

    return (
        <div style={{ display: 'flex', minHeight: '100vh', width: '100%' }}>
            {/* Sidebar */}
            <aside className="glass" style={{ width: '260px', padding: '24px 16px', display: 'flex', flexDirection: 'column', borderRight: '1px solid var(--border-color)', borderTop: 'none', borderBottom: 'none', borderLeft: 'none', borderRadius: 0 }}>
                <div style={{ padding: '0 12px', marginBottom: '32px' }}>
                    <h1 className="text-gradient" style={{ fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '8px', lineHeight: '1.2' }}>
                        <Home size={24} color="var(--accent-primary)" />
                        Painel <span style={{ fontWeight: 300 }}>Casas e Chalés Curitiba</span>
                    </h1>
                </div>

                <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <Link
                        to="/"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px 16px',
                            borderRadius: 'var(--radius-md)',
                            color: location.pathname === '/' ? 'var(--text-primary)' : 'var(--text-secondary)',
                            background: location.pathname === '/' ? 'rgba(255,255,255,0.05)' : 'transparent',
                            fontWeight: location.pathname === '/' ? 500 : 400
                        }}
                    >
                        <LayoutDashboard size={20} />
                        Catálogo
                    </Link>
                    <Link
                        to="/novo"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px 16px',
                            borderRadius: 'var(--radius-md)',
                            color: location.pathname.includes('/novo') || location.pathname.includes('/editar') ? 'var(--text-primary)' : 'var(--text-secondary)',
                            background: location.pathname.includes('/novo') || location.pathname.includes('/editar') ? 'rgba(255,255,255,0.05)' : 'transparent',
                            fontWeight: location.pathname.includes('/novo') || location.pathname.includes('/editar') ? 500 : 400
                        }}
                    >
                        <PlusSquare size={20} />
                        Cadastrar Modelo
                    </Link>
                    <Link
                        to="/media"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px 16px',
                            borderRadius: 'var(--radius-md)',
                            color: location.pathname.includes('/media') ? 'var(--text-primary)' : 'var(--text-secondary)',
                            background: location.pathname.includes('/media') ? 'rgba(255,255,255,0.05)' : 'transparent',
                            fontWeight: location.pathname.includes('/media') ? 500 : 400
                        }}
                    >
                        <Video size={20} />
                        Mídias
                    </Link>
                    <Link
                        to="/faq"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px 16px',
                            borderRadius: 'var(--radius-md)',
                            color: location.pathname.includes('/faq') ? 'var(--text-primary)' : 'var(--text-secondary)',
                            background: location.pathname.includes('/faq') ? 'rgba(255,255,255,0.05)' : 'transparent',
                            fontWeight: location.pathname.includes('/faq') ? 500 : 400
                        }}
                    >
                        <HelpCircle size={20} />
                        FAQ
                    </Link>
                    <Link
                        to="/whatsapp"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px 16px',
                            borderRadius: 'var(--radius-md)',
                            color: location.pathname.includes('/whatsapp') ? 'var(--text-primary)' : 'var(--text-secondary)',
                            background: location.pathname.includes('/whatsapp') ? 'rgba(255,255,255,0.05)' : 'transparent',
                            fontWeight: location.pathname.includes('/whatsapp') ? 500 : 400
                        }}
                    >
                        <MessageSquare size={20} />
                        WhatsApp
                    </Link>
                </nav>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, padding: '32px 48px', overflowY: 'auto' }} className="animate-fade-in">
                <Outlet />
            </main>
        </div>
    );
};
