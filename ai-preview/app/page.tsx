import { ArrowRight, CheckCircle, Star, Zap, Shield, Globe } from 'lucide-react'
import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="relative">
      {/* Hero Section */}
      <section className="relative px-6 lg:px-8 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <div className="mb-8 inline-flex items-center rounded-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm px-6 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 ring-1 ring-slate-200 dark:ring-slate-700 shadow-lg">
              <Star className="mr-2 h-4 w-4 text-yellow-500" />
              New: Premium features now available
            </div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-6xl lg:text-7xl">
              Build Something
              <span className="block bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                Extraordinary
              </span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-slate-600 dark:text-slate-300 max-w-3xl mx-auto">
              Create stunning applications with our premium platform. Fast, secure, and designed for the modern web. Join thousands of developers who trust our solution.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6">
              <Link
                href="#features"
                className="group relative inline-flex items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-4 text-sm font-semibold text-white shadow-lg transition-all duration-200 hover:scale-105 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                Get Started
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                href="#about"
                className="inline-flex items-center text-sm font-semibold leading-6 text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                Learn more
                <ArrowRight className="ml-1 h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-base font-semibold leading-7 text-blue-600 dark:text-blue-400">
              Everything you need
            </h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Powerful features for modern development
            </p>
            <p className="mt-6 text-lg leading-8 text-slate-600 dark:text-slate-300">
              Our platform provides all the tools you need to build, deploy, and scale your applications with confidence.
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
              <div className="group relative">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/10 to-purple-500/10 opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative flex flex-col items-start p-8 rounded-2xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm ring-1 ring-slate-200 dark:ring-slate-700 shadow-lg transition-all duration-200 group-hover:scale-105 group-hover:shadow-xl">
                  <div className="rounded-lg bg-blue-600 p-2 ring-1 ring-blue-600/10">
                    <Zap className="h-6 w-6 text-white" />
                  </div>
                  <dt className="mt-4 font-semibold text-slate-900 dark:text-white">
                    Lightning Fast
                  </dt>
                  <dd className="mt-2 leading-7 text-slate-600 dark:text-slate-300">
                    Optimized for performance with cutting-edge technology. Experience blazing-fast load times and smooth interactions.
                  </dd>
                </div>
              </div>
              <div className="group relative">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/10 to-pink-500/10 opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative flex flex-col items-start p-8 rounded-2xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm ring-1 ring-slate-200 dark:ring-slate-700 shadow-lg transition-all duration-200 group-hover:scale-105 group-hover:shadow-xl">
                  <div className="rounded-lg bg-purple-600 p-2 ring-1 ring-purple-600/10">
                    <Shield className="h-6 w-6 text-white" />
                  </div>
                  <dt className="mt-4 font-semibold text-slate-900 dark:text-white">
                    Secure by Design
                  </dt>
                  <dd className="mt-2 leading-7 text-slate-600 dark:text-slate-300">
                    Enterprise-grade security with end-to-end encryption. Your data is protected with industry-leading security measures.
                  </dd>
                </div>
              </div>
              <div className="group relative">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-pink-500/10 to-blue-500/10 opacity-0 transition-opacity group-hover:opacity-100" />
                <div className="relative flex flex-col items-start p-8 rounded-2xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm ring-1 ring-slate-200 dark:ring-slate-700 shadow-lg transition-all duration-200 group-hover:scale-105 group-hover:shadow-xl">
                  <div className="rounded-lg bg-pink-600 p-2 ring-1 ring-pink-600/10">
                    <Globe className="h-6 w-6 text-white" />
                  </div>
                  <dt className="mt-4 font-semibold text-slate-900 dark:text-white">
                    Global Scale
                  </dt>
                  <dd className="mt-2 leading-7 text-slate-600 dark:text-slate-300">
                    Deploy worldwide with our global CDN. Reach users anywhere with minimal latency and maximum reliability.
                  </dd>
                </div>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 px-6 py-24 text-center shadow-2xl sm:px-16">
            <div className="absolute inset-0 bg-black/20" />
            <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent" />
            <div className="relative">
              <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Ready to get started?
              </h2>
              <p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-white/90">
                Join thousands of developers who are already building amazing things. Start your journey today.
              </p>
              <div className="mt-10 flex items-center justify-center gap-x-6">
                <Link
                  href="#signup"
                  className="group relative inline-flex items-center justify-center rounded-full bg-white px-8 py-4 text-sm font-semibold text-slate-900 shadow-lg transition-all duration-200 hover:scale-105 hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Start Free Trial
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="#contact"
                  className="inline-flex items-center text-sm font-semibold leading-6 text-white hover:text-white/80 transition-colors"
                >
                  Contact Sales
                  <ArrowRight className="ml-1 h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm border-t border-slate-200 dark:border-slate-700">
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
          <div className="text-center">
            <p className="text-sm leading-5 text-slate-500 dark:text-slate-400">
              © 2024 Your Company. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </main>
  )
}