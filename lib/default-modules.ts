// Default module sets, keyed by a recognizable category slug/title fragment.
// Used by the admin "Generate Default Modules" action so Krish never has to
// hand-create the same sixteen LLD modules from scratch.

export interface DefaultModuleTemplate {
  title: string;
  description: string;
}

export const LLD_DEFAULT_MODULES: DefaultModuleTemplate[] = [
  { title: "LLD Introduction", description: "What low-level design is and how it fits between requirements and code." },
  { title: "OOP Fundamentals", description: "Objects, classes, encapsulation, inheritance, polymorphism, abstraction." },
  { title: "Class Relationships", description: "Association, aggregation, composition, dependency." },
  { title: "Design Principles", description: "DRY, KISS, YAGNI, and other foundational principles." },
  { title: "SOLID Principles", description: "Single responsibility through dependency inversion." },
  { title: "UML Diagrams", description: "Class, sequence, and activity diagrams for communicating design." },
  { title: "Design Patterns Introduction", description: "Why patterns exist and how to recognize when to reach for one." },
  { title: "Creational Design Patterns", description: "Factory, Abstract Factory, Builder, Singleton, Prototype." },
  { title: "Structural Design Patterns", description: "Adapter, Decorator, Facade, Composite, Proxy, Bridge." },
  { title: "Behavioral Design Patterns", description: "Strategy, Observer, Command, State, Iterator, Visitor." },
  { title: "Architectural & Practical Patterns", description: "MVC, layered architecture, and patterns beyond the GoF catalog." },
  { title: "Concurrency & Thread Safety", description: "Race conditions, locks, thread-safe design." },
  { title: "Error Handling & Reliability", description: "Exceptions, fault tolerance, defensive design." },
  { title: "Dependency Management", description: "Dependency injection and inversion of control." },
  { title: "Clean Code", description: "Naming, functions, and code that reads like prose." },
  { title: "Interview Preparation", description: "Common LLD interview problems and how to approach them." },
];

// Add more sets here as new categories are introduced, e.g. HLD_DEFAULT_MODULES.
export const DEFAULT_MODULE_SETS: Record<string, DefaultModuleTemplate[]> = {
  lld: LLD_DEFAULT_MODULES,
  "low level design": LLD_DEFAULT_MODULES,
  "low-level-design": LLD_DEFAULT_MODULES,
};

export function findDefaultModuleSet(categoryTitle: string): DefaultModuleTemplate[] | null {
  const key = categoryTitle.trim().toLowerCase();
  return DEFAULT_MODULE_SETS[key] ?? null;
}
