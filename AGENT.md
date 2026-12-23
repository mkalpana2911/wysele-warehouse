# AGENT.md — WareFlow Engineering & Coding Guidelines

This file defines the mandatory coding standards for every prompt and task in this repository.

## 1. File Size & Modularity (300–400 Lines Max)
- **Strict File Line Limit**: Every new or edited source file (`.ts`, `.tsx`, `.css`) should stay between **300 and 400 lines maximum** (never exceed 400 lines).
- **Split Large Modules**: If a component or module grows beyond 350–400 lines, extract focused sub-components, hooks, or helper modules into dedicated files.
- **Single Responsibility**: Keep each file focused on one clear domain responsibility (e.g., types, mock data, layout shell, table view, form modal).

## 2. Manual, Original, Human-Written Coding Style
- **Write Clean Manual Code**: Author clear, idiomatic TypeScript and React code directly tailored to the business domain (`WareFlow` multi-tenant warehouse operations).
- **Avoid Generic Boilerplate**: Do not leave unused imports, dead branches, redundant wrapper components, or repetitive copy-pasted JSX blocks.
- **Extract Shared Helpers**: When two UI blocks or data transformations share logic, extract a small, well-named helper function or reusable component.
- **Meaningful Naming & Comments**: Use domain-accurate names (`tenantId`, `availableStock`, `rolePermissions`) and write brief comments only to explain non-obvious business rules (such as `Available = On-Hand - Reserved` or tenant isolation invariants).
- **Original Structure**: Keep code structure natural, concise, and maintainable so it reads as clean human-authored engineering work.

## 3. Architecture & Multi-Tenancy Rules
- **Tenant Isolation**: All warehouse owner data (warehouses, inventory, employees, roles, tasks, audit logs) must be scoped strictly by `tenantId`.
- **Role-Based Access**: Enforce role permissions (`SaaS Super Admin`, `Warehouse Owner`, `Warehouse Manager`, `Inventory Manager`, `Warehouse Operator`, `Auditor`, and custom roles) across navigation and action controls.
- **Design Tokens**: Use the WareFlow palette consistently — Midnight Navy (`#101B2D`), Steel Blue (`#233A56`), Champagne Gold (`#D6B779`), Warm Ivory (`#F5F3EE`), and crisp white cards.
