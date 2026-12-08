import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Check } from "@phosphor-icons/react";
import { toast } from "sonner";
import { useAuth, formatApiError } from "../lib/auth";
import BrandWordmark from "../components/editorial/BrandWordmark";

function slugify(s) {
    return s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
}

export default function RegisterPage() {
    const [form, setForm] = useState({
        restaurant_name: "",
        name: "",
        email: "",
        password: "",
        slug: "",
    });
    const [loading, setLoading] = useState(false);
    const { register } = useAuth();
    const nav = useNavigate();

    function update(k, v) {
        setForm((f) => {
            const next = { ...f, [k]: v };
            if (k === "restaurant_name" && !f.slug) next.slug = slugify(v);
            return next;
        });
    }

    async function onSubmit(e) {
        e.preventDefault();
        setLoading(true);
        try {
            await register({ ...form, slug: form.slug || slugify(form.restaurant_name) });
            toast.success("Welcome to Table.AR");
            nav("/dashboard");
        } catch (err) {
            toast.error(formatApiError(err, "Registration failed"));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div
            className="min-h-[100dvh] w-full max-w-full overflow-x-clip sunlit-backdrop grid md:grid-cols-2"
            data-testid="register-page"
        >
            {/* Left Deep Espresso Panel */}
            <div className="hidden md:flex flex-col justify-between p-12 bg-[#271811] text-[#FAF6F0] border-r border-[#271811]/20 relative overflow-hidden">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-32 -left-20 w-[420px] h-[420px] rounded-full bg-[#B56544]/20 blur-3xl"
                />
                <Link to="/" className="relative z-10 inline-flex items-center">
                    <BrandWordmark theme="dark" />
                </Link>

                <div className="relative z-10 my-auto py-8">
                    <h2 className="font-editorial text-6xl lg:text-7xl leading-[0.94]">
                        Start<br />
                        in <span className="text-[#D29876] italic font-normal">10 min.</span>
                    </h2>
                    <p className="mt-6 max-w-md text-[#F3ECE1]/78 text-base leading-relaxed">
                        Register your restaurant, open your diner menu link, print table QR cards, and connect the kitchen screen.
                    </p>
                    <ul className="mt-8 space-y-3 text-sm text-[#F3ECE1]/85">
                        {[
                            "1:1 WebAR menu on Safari & Chrome with no app install",
                            "Live WebSocket kitchen ticket board",
                            "Separate data per restaurant from day one",
                        ].map((item) => (
                            <li key={item} className="flex items-center gap-2.5">
                                <span className="w-5 h-5 rounded-full bg-[#B56544]/25 text-[#D29876] grid place-items-center shrink-0">
                                    <Check size={12} weight="bold" />
                                </span>
                                <span>{item}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="relative z-10 text-[11px] uppercase tracking-[0.2em] font-semibold text-[#F3ECE1]/55">
                    No credit card required · Ready in minutes
                </div>
            </div>

            {/* Right Registration Form */}
            <div className="flex flex-col justify-center items-center p-6 sm:p-10">
                <div className="w-full max-w-md mb-6 md:hidden">
                    <Link to="/">
                        <BrandWordmark />
                    </Link>
                </div>

                <form
                    onSubmit={onSubmit}
                    className="w-full max-w-md editorial-card p-7 sm:p-9 bg-[#FAF6F0]"
                    data-testid="register-form"
                >
                    <div className="text-[11px] uppercase tracking-[0.2em] font-bold text-[#B56544]">
                        Create Restaurant Space
                    </div>
                    <h1 className="font-editorial text-4xl sm:text-5xl mt-2 text-[#271811]">Register.</h1>
                    <p className="mt-2 text-[#6A584C] text-sm">
                        Already a merchant?{" "}
                        <Link
                            to="/login"
                            className="text-[#271811] underline underline-offset-4 decoration-[#B56544] font-semibold hover:text-[#B56544] transition-colors"
                            data-testid="link-login"
                        >
                            Log in →
                        </Link>
                    </p>

                    <label className="block mt-6">
                        <span className="text-[11px] uppercase tracking-[0.16em] font-bold text-[#6A584C]">Restaurant name</span>
                        <input
                            required
                            placeholder="Osteria Solare"
                            value={form.restaurant_name}
                            onChange={(e) => update("restaurant_name", e.target.value)}
                            className="editorial-input mt-2"
                            data-testid="register-restaurant-input"
                        />
                    </label>

                    <label className="block mt-4">
                        <span className="text-[11px] uppercase tracking-[0.16em] font-bold text-[#6A584C]">Public URL slug</span>
                        <div className="mt-2 flex items-stretch rounded-xl border border-[#271811]/15 bg-[#FFFFFF] overflow-hidden focus-within:border-[#B56544] focus-within:ring-2 focus-within:ring-[#B56544]/20 transition-all">
                            <span className="px-3.5 flex items-center text-xs text-[#6A584C] border-r border-[#271811]/12 bg-[#EAE0D0]/65 font-mono">
                                /m/
                            </span>
                            <input
                                required
                                value={form.slug}
                                onChange={(e) => update("slug", slugify(e.target.value))}
                                className="flex-1 px-3.5 py-2.5 text-sm text-[#271811] focus:outline-none bg-transparent font-mono"
                                data-testid="register-slug-input"
                            />
                        </div>
                    </label>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                        <label className="block">
                            <span className="text-[11px] uppercase tracking-[0.16em] font-bold text-[#6A584C]">Your name</span>
                            <input
                                required
                                placeholder="Elena Rossi"
                                value={form.name}
                                onChange={(e) => update("name", e.target.value)}
                                className="editorial-input mt-2"
                                data-testid="register-name-input"
                            />
                        </label>
                        <label className="block">
                            <span className="text-[11px] uppercase tracking-[0.16em] font-bold text-[#6A584C]">Email</span>
                            <input
                                type="email"
                                required
                                placeholder="you@bistro.co"
                                value={form.email}
                                onChange={(e) => update("email", e.target.value)}
                                className="editorial-input mt-2"
                                data-testid="register-email-input"
                            />
                        </label>
                    </div>

                    <label className="block mt-4">
                        <span className="text-[11px] uppercase tracking-[0.16em] font-bold text-[#6A584C]">
                            Password (min 6 chars)
                        </span>
                        <input
                            type="password"
                            required
                            minLength={6}
                            placeholder="••••••••"
                            value={form.password}
                            onChange={(e) => update("password", e.target.value)}
                            className="editorial-input mt-2"
                            data-testid="register-password-input"
                        />
                    </label>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-espresso w-full mt-7 px-6 py-3.5 text-sm inline-flex items-center justify-center gap-2"
                        data-testid="register-submit-btn"
                    >
                        {loading ? "Creating your restaurant…" : "Launch my restaurant"}
                        {!loading && <ArrowRight size={16} weight="bold" />}
                    </button>
                </form>
            </div>
        </div>
    );
}
