import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Sparkle } from "@phosphor-icons/react";
import { toast } from "sonner";
import { useAuth, formatApiError } from "../lib/auth";
import BrandWordmark from "../components/editorial/BrandWordmark";
import { SparkleOrbit } from "../components/editorial/EditorialPrimitives";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const { login } = useAuth();
    const nav = useNavigate();

    async function onSubmit(e) {
        e.preventDefault();
        setLoading(true);
        try {
            const u = await login(email.trim(), password);
            toast.success(`Welcome back, ${u.name}`);
            if (u.role === "super_admin") nav("/superadmin");
            else nav("/dashboard");
        } catch (err) {
            toast.error(formatApiError(err, "Login failed"));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div
            className="min-h-[100dvh] w-full max-w-full overflow-x-clip sunlit-backdrop grid md:grid-cols-2"
            data-testid="login-page"
        >
            {/* Left Editorial Studio Panel */}
            <div className="hidden md:flex flex-col justify-between p-12 bg-[#EAE0D0] text-[#271811] border-r border-[#271811]/12 relative overflow-hidden">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-28 -right-28 w-[440px] h-[440px] rounded-full bg-[#FAF6F0]/60 blur-3xl"
                />
                <Link to="/" className="relative z-10 inline-flex items-center" data-testid="login-brand">
                    <BrandWordmark />
                </Link>

                <div className="relative z-10 my-auto py-8">
                    <div className="relative inline-block">
                        <SparkleOrbit className="w-64 -top-10 -right-12 absolute opacity-70" />
                        <h2 className="font-editorial text-6xl lg:text-7xl leading-[0.94] text-[#271811]">
                            Welcome<br />
                            back, <span className="text-[#B56544] italic font-normal">chef.</span>
                        </h2>
                    </div>
                    <p className="mt-6 max-w-md text-[#6A584C] text-base leading-relaxed font-medium">
                        Sign in to update dishes and 3D models, print table QRs, or watch live orders come in.
                    </p>
                </div>

                <div className="relative z-10 pt-6 border-t border-[#271811]/12">
                    <div className="text-[11px] uppercase tracking-[0.18em] font-bold text-[#6A584C] mb-3 flex items-center gap-1.5">
                        <Sparkle size={12} weight="fill" className="text-[#B56544]" />
                        Instant Demo Access
                    </div>
                    <button
                        type="button"
                        onClick={() => { setEmail("demo@spice.co"); setPassword("demo123"); }}
                        className="btn-espresso px-5 py-2.5 text-xs inline-flex items-center gap-2"
                        data-testid="demo-quickfill-btn"
                    >
                        Fill Demo Login (demo@spice.co) <ArrowRight size={14} weight="bold" />
                    </button>
                </div>
            </div>

            {/* Right Form Area */}
            <div className="flex flex-col justify-center items-center p-6 sm:p-10">
                <div className="w-full max-w-md mb-8 md:hidden flex items-center justify-between">
                    <Link to="/" data-testid="login-brand-mobile">
                        <BrandWordmark />
                    </Link>
                    <button
                        type="button"
                        onClick={() => { setEmail("demo@spice.co"); setPassword("demo123"); }}
                        className="btn-outline-espresso px-3.5 py-1.5 text-[11px]"
                    >
                        Fill Demo
                    </button>
                </div>

                <form
                    onSubmit={onSubmit}
                    className="w-full max-w-md editorial-card p-7 sm:p-9 bg-[#FAF6F0]"
                    data-testid="login-form"
                >
                    <div className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#B56544]">
                        Merchant & Operator Portal
                    </div>
                    <h1 className="font-editorial text-4xl sm:text-5xl mt-2 text-[#271811]">Log in.</h1>
                    <p className="mt-2 text-[#6A584C] text-sm">
                        No account yet?{" "}
                        <Link
                            to="/register"
                            className="text-[#271811] underline underline-offset-4 decoration-[#B56544] font-semibold hover:text-[#B56544] transition-colors"
                            data-testid="link-register"
                        >
                            Start free →
                        </Link>
                    </p>

                    <label className="block mt-8">
                        <span className="text-[11px] uppercase tracking-[0.16em] font-bold text-[#6A584C]">Email</span>
                        <input
                            type="email"
                            required
                            placeholder="chef@restaurant.co"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="editorial-input mt-2"
                            data-testid="login-email-input"
                        />
                    </label>
                    <label className="block mt-5">
                        <span className="text-[11px] uppercase tracking-[0.16em] font-bold text-[#6A584C]">Password</span>
                        <input
                            type="password"
                            required
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="editorial-input mt-2"
                            data-testid="login-password-input"
                        />
                    </label>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-espresso w-full mt-8 px-6 py-3.5 text-sm inline-flex items-center justify-center gap-2"
                        data-testid="login-submit-btn"
                    >
                        {loading ? "Logging in…" : "Log in"}
                        {!loading && <ArrowRight size={16} weight="bold" />}
                    </button>
                </form>
            </div>
        </div>
    );
}
