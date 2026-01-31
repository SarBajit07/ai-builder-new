<<<<<<< HEAD
"use client";
import { useState } from 'react';

import { Plus, Trash2, CheckCircle } from 'lucide-react';

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

export default function Page() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState('');

  const addTodo = () => {
    if (!input.trim()) return;
    setTodos([...todos, { id: Date.now(), text: input.trim(), completed: false }]);
    setInput('');
  };

  const toggleComplete = (id: number) => {
    setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  return (
    <div className='min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 flex items-center justify-center p-4 sm:p-6 lg:p-8'> 
      <div className='w-full max-w-2xl'> 
        <h1 className='text-4xl sm:text-5xl font-extrabold text-center bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-10 tracking-tight'>Modern Todo App</h1> 
        <div className='bg-white/70 dark:bg-gray-950/70 backdrop-blur-lg border border-white/20 dark:border-gray-800/50 shadow-2xl rounded-3xl p-6 sm:p-10'> 
          <div className='flex flex-col sm:flex-row gap-4 mb-8'> 
            <input 
              value={input} 
              onChange={e => setInput(e.target.value)} 
              onKeyDown={e => e.key === 'Enter' && addTodo()} 
              placeholder='Add a new task...' 
              className='flex-1 px-5 py-4 rounded-2xl border border-gray-300 dark:border-gray-700 bg-white/60 dark:bg-gray-900/60 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all text-lg' 
            /> 
            <button 
              onClick={addTodo} 
              className='px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-medium rounded-2xl shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 flex items-center justify-center gap-2 text-lg' 
            > 
              <Plus size={22} /> Add 
            </button> 
          </div> 
          {todos.length === 0 ? ( 
            <p className='text-center text-gray-500 dark:text-gray-400 text-lg py-12'>Your todo list is empty. Add your first task!</p> 
          ) : ( 
            <ul className='space-y-4'> 
              {todos.map(todo => (
                <li key={todo.id} className='flex items-center justify-between p-5 bg-white/50 dark:bg-gray-800/50 rounded-2xl border border-gray-200/50 dark:border-gray-700/50 shadow-sm hover:shadow-md transition-all group'> 
                  <div className='flex items-center gap-4 flex-1'> 
                    <button onClick={() => toggleComplete(todo.id)}> 
                      <CheckCircle 
                        size={28} 
                        className={`transition-colors ${todo.completed ? 'text-green-500' : 'text-gray-400 hover:text-gray-500'}`} 
                      /> 
                    </button> 
                    <span className={`text-lg ${todo.completed ? 'line-through text-gray-500' : 'text-gray-900 dark:text-gray-100'}`}> 
                      {todo.text} 
                    </span> 
                  </div> 
                  <button onClick={() => deleteTodo(todo.id)} className='text-red-500 hover:text-red-600 opacity-70 hover:opacity-100 transition-opacity'> 
                    <Trash2 size={22} /> 
                  </button> 
                </li> 
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
=======
import { Github, Linkedin, Mail, ExternalLink, Code, Palette, Database, Globe } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import Image from 'next/image'
import Link from 'next/link'

export default function HomePage() {
  const projects = [
    {
      title: 'E-Commerce Platform',
      description: 'Full-stack e-commerce solution with React, Node.js, and PostgreSQL',
      image: '/api/placeholder/400/250',
      tech: ['React', 'Node.js', 'PostgreSQL', 'Stripe'],
      github: '#',
      live: '#'
    },
    {
      title: 'Task Management App',
      description: 'Collaborative task management with real-time updates',
      image: '/api/placeholder/400/250',
      tech: ['Next.js', 'TypeScript', 'Prisma', 'Socket.io'],
      github: '#',
      live: '#'
    },
    {
      title: 'Weather Dashboard',
      description: 'Beautiful weather app with location-based forecasts',
      image: '/api/placeholder/400/250',
      tech: ['Vue.js', 'OpenWeather API', 'Chart.js'],
      github: '#',
      live: '#'
    }
  ]

  const skills = [
    { name: 'Frontend Development', icon: Code, items: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'] },
    { name: 'Backend Development', icon: Database, items: ['Node.js', 'Python', 'PostgreSQL', 'MongoDB'] },
    { name: 'Design & UI/UX', icon: Palette, items: ['Figma', 'Adobe XD', 'Responsive Design', 'Accessibility'] },
    { name: 'DevOps & Tools', icon: Globe, items: ['Docker', 'AWS', 'Git', 'CI/CD'] }
  ]

  return (
    <main className="relative">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-black/20 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              JD
            </div>
            <div className="hidden md:flex space-x-8">
              <Link href="#home" className="hover:text-blue-400 transition-colors">Home</Link>
              <Link href="#about" className="hover:text-blue-400 transition-colors">About</Link>
              <Link href="#projects" className="hover:text-blue-400 transition-colors">Projects</Link>
              <Link href="#skills" className="hover:text-blue-400 transition-colors">Skills</Link>
              <Link href="#contact" className="hover:text-blue-400 transition-colors">Contact</Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="min-h-screen flex items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20 backdrop-blur-3xl"></div>
        <div className="relative z-10 text-center max-w-4xl mx-auto px-4">
          <div className="mb-8">
            <div className="w-32 h-32 mx-auto mb-6 rounded-full bg-gradient-to-r from-blue-400 to-purple-400 p-1">
              <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center">
                <span className="text-4xl font-bold">JD</span>
              </div>
            </div>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Rajnikant Joshi
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-gray-300">
            Full Stack Developer & UI/UX Enthusiast
          </p>
          <p className="text-lg mb-12 text-gray-400 max-w-2xl mx-auto">
            Crafting beautiful, functional web experiences with modern technologies. 
            Passionate about clean code, user experience, and innovative solutions.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-8 py-3 rounded-full transition-all duration-300 hover:scale-105">
              View My Work
            </Button>
            <Button variant="outline" className="border-white/20 text-white hover:bg-white/10 px-8 py-3 rounded-full transition-all duration-300 hover:scale-105">
              Download CV
            </Button>
          </div>
          <div className="flex justify-center space-x-6 mt-12">
            <Link href="#" className="text-gray-400 hover:text-white transition-colors hover:scale-110 transform duration-300">
              <Github size={24} />
            </Link>
            <Link href="#" className="text-gray-400 hover:text-white transition-colors hover:scale-110 transform duration-300">
              <Linkedin size={24} />
            </Link>
            <Link href="#" className="text-gray-400 hover:text-white transition-colors hover:scale-110 transform duration-300">
              <Mail size={24} />
            </Link>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            About Me
          </h2>
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-lg text-gray-300 mb-6 leading-relaxed">
                I'm a passionate full-stack developer with over 5 years of experience creating 
                digital solutions that make a difference. I specialize in modern web technologies 
                and have a keen eye for design and user experience.
              </p>
              <p className="text-lg text-gray-300 mb-6 leading-relaxed">
                When I'm not coding, you'll find me exploring new technologies, contributing to 
                open-source projects, or sharing knowledge with the developer community.
              </p>
              <div className="flex flex-wrap gap-3">
                {['JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'Python'].map((tech) => (
                  <span key={tech} className="px-4 py-2 bg-white/10 rounded-full text-sm backdrop-blur-sm border border-white/20">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="w-full h-96 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-2xl backdrop-blur-sm border border-white/10 flex items-center justify-center">
                <div className="text-6xl opacity-20">👨‍💻</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Projects Section */}
      <section id="projects" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Featured Projects
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project, index) => (
              <Card key={index} className="group bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-105 overflow-hidden">
                <div className="relative h-48 bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                  <div className="text-4xl opacity-30">🚀</div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold mb-3 text-white group-hover:text-blue-400 transition-colors">
                    {project.title}
                  </h3>
                  <p className="text-gray-400 mb-4 text-sm leading-relaxed">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {project.tech.map((tech) => (
                      <span key={tech} className="px-2 py-1 bg-white/10 rounded text-xs text-gray-300">
                        {tech}
                      </span>
                    ))}
                  </div>
                  <div className="flex space-x-4">
                    <Link href={project.github} className="text-gray-400 hover:text-white transition-colors">
                      <Github size={20} />
                    </Link>
                    <Link href={project.live} className="text-gray-400 hover:text-white transition-colors">
                      <ExternalLink size={20} />
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Skills Section */}
      <section id="skills" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Skills & Expertise
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {skills.map((skill, index) => {
              const IconComponent = skill.icon
              return (
                <Card key={index} className="bg-white/5 backdrop-blur-sm border border-white/10 hover:border-white/20 transition-all duration-300 hover:scale-105 p-6">
                  <div className="flex items-center mb-4">
                    <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg mr-4">
                      <IconComponent size={24} className="text-white" />
                    </div>
                    <h3 className="text-lg font-semibold text-white">{skill.name}</h3>
                  </div>
                  <ul className="space-y-2">
                    {skill.items.map((item) => (
                      <li key={item} className="text-gray-400 text-sm">
                        • {item}
                      </li>
                    ))}
                  </ul>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-center mb-16 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            Get In Touch
          </h2>
          <Card className="bg-white/5 backdrop-blur-sm border border-white/10 p-8">
            <div className="text-center mb-8">
              <p className="text-lg text-gray-300 mb-6">
                I'm always interested in new opportunities and exciting projects. 
                Let's discuss how we can work together!
              </p>
            </div>
            <form className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Name</label>
                  <input 
                    type="text" 
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-blue-400 text-white placeholder-gray-400"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Email</label>
                  <input 
                    type="email" 
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-blue-400 text-white placeholder-gray-400"
                    placeholder="your.email@example.com"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Subject</label>
                <input 
                  type="text" 
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-blue-400 text-white placeholder-gray-400"
                  placeholder="Project inquiry"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Message</label>
                <textarea 
                  rows={6}
                  className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:outline-none focus:border-blue-400 text-white placeholder-gray-400 resize-none"
                  placeholder="Tell me about your project..."
                ></textarea>
              </div>
              <div className="text-center">
                <Button className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white px-8 py-3 rounded-full transition-all duration-300 hover:scale-105">
                  Send Message
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-white/10">
        <div className="max-w-6xl mx-auto text-center">
          <p className="text-gray-400 mb-4">
            © 2024 John Doe. All rights reserved.
          </p>
          <div className="flex justify-center space-x-6">
            <Link href="#" className="text-gray-400 hover:text-white transition-colors">
              <Github size={20} />
            </Link>
            <Link href="#" className="text-gray-400 hover:text-white transition-colors">
              <Linkedin size={20} />
            </Link>
            <Link href="#" className="text-gray-400 hover:text-white transition-colors">
              <Mail size={20} />
            </Link>
          </div>
        </div>
      </footer>
    </main>
  )
>>>>>>> rajni
}