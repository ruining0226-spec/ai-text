"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/Button";

export function Hero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative min-h-screen overflow-hidden px-5 pt-28 sm:px-8 lg:px-12">
      <div
        className="absolute inset-0 scale-105 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1581092162384-8987c1d64926?auto=format&fit=crop&w=1800&q=85')",
        }}
      />
      <div className="noise-overlay absolute inset-0" />
      <div className="industrial-grid absolute inset-0 opacity-60" />
      <div className="relative mx-auto flex min-h-[calc(100vh-7rem)] max-w-7xl items-center">
        <motion.div
          className="max-w-4xl"
          initial={reduceMotion ? false : { opacity: 0, y: 32 }}
          animate={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: "easeOut" }}
        >
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.28em] text-industrial-yellow">
            Engineered compressed air systems
          </p>
          <h1 className="max-w-4xl text-5xl font-semibold leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-7xl">
            Industrial Air Compressor Solutions
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-200 sm:text-xl">
            Energy-saving compressed air systems for global factories and
            industrial applications.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button href="/contact">Get a Quote</Button>
            <Button href="/products" variant="secondary">
              View Products
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
