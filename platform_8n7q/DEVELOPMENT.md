# Development Guide - Platform 8 & 7/4

This guide covers local development setup and workflows for Platform 8 & 7/4.

## 🛠️ Development Setup

### Prerequisites

- **Node.js** 18.0.0 or higher
- **npm** 8.0.0 or higher  
- **Docker** and **Docker Compose**
- **Git**

### Quick Start

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-org/platform-8-7-quarters.git
   cd platform-8-7-quarters
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment**
   ```bash
   cp .env.example .env
   # Edit .env with your development settings
   ```

4. **Start development services**
   ```bash
   # Start database and Redis with Docker
   docker-compose up -d postgres redis
   
   # Run database migrations
   npm run db:migrate
   
   # Seed with sample data
   npm run db:seed
   
   # Start development servers
   npm run dev
   ```

5. **Access the application**
   - Web: http://localhost:3000
   - API: http://localhost:3001
   - Database: localhost:5432
   - Redis: localhost:6379

## 📁 Project Structure

```
platform-8-7-quarters/
├── apps/
│   ├── api/                 # NestJS API server
│   │   ├── src/
│   │   │   ├── auth/        # Authentication & wallet verification
│   │   │   ├── wallet/      # Wallet management
│   │   │   ├── wizard/      # Wizard profiles
│   │   │   ├── aura/        # Aura scoring system
│   │   │   ├── houses/      # House assignment engine
│   │   │   ├── leaderboard/ # Leaderboard APIs
│   │   │   ├── social/      # Social media integration
│   │   │   ├── data/        # Data indexing providers
│   │   │   ├── admin/       # Admin console APIs
│   │   │   └── aura-card/   # Aura card generation
│   │   └── prisma/          # Database schema & migrations
│   └── web/                 # Next.js web application
│       ├── app/             # App router pages
│       ├── components/      # React components
│       ├── lib/             # Utility functions
│       ├── hooks/           # Custom React hooks
│       └── store/           # State management
├── packages/
│   └── shared/              # Shared types & utilities
├── database/                # Database initialization
├── docker-compose.yml       # Development containers
└── docs/                    # Documentation
```

## 🔧 Development Workflow

### Running Components

```bash
# Start all services
npm run dev

# Start individual services
npm run dev:api    # API server only
npm run dev:web    # Web app only

# Database operations
npm run db:migrate      # Run migrations
npm run db:migrate:dev  # Create and run new migration
npm run db:seed        # Seed with sample data
npm run db:studio      # Open Prisma Studio
npm run db:reset       # Reset database (destructive)
```

### Database Development

#### Creating Migrations

```bash
# 1. Modify schema in apps/api/prisma/schema.prisma
# 2. Generate and apply migration
cd apps/api
npx prisma migrate dev --name descriptive_migration_name

# 3. Generate Prisma client
npx prisma generate
```

#### Working with Data

```bash
# View data in browser
npm run db:studio

# Direct database access
docker-compose exec postgres psql -U platform874 -d platform874_db

# Reset database completely
npm run db:reset
npm run db:seed
```

### Code Quality

```bash
# Linting
npm run lint           # Check all projects
npm run lint:fix       # Fix auto-fixable issues

# Type checking  
npm run type-check     # TypeScript validation

# Formatting
npm run format         # Format with Prettier

# Testing
npm run test           # Run unit tests
npm run test:watch     # Watch mode
npm run test:e2e       # End-to-end tests
```

## 🧪 Testing Strategy

### Unit Tests

Located alongside source files with `.spec.ts` or `.test.ts` extension:

```bash
# API unit tests
cd apps/api
npm run test

# Web unit tests  
cd apps/web
npm run test
```

### Integration Tests

Test full API workflows:

```bash
# API integration tests
cd apps/api
npm run test:integration

# Database integration tests
npm run test:db
```

### E2E Tests

Test complete user workflows:

```bash
# Full application E2E
npm run test:e2e

# Individual test suites
npm run test:e2e -- --grep "wallet connection"
```

### Test Database

Tests use a separate test database:

```bash
# Set up test database
cp .env.test.example .env.test
npm run db:test:migrate
```

## 🔌 API Development

### Adding New Endpoints

1. **Create module structure**
   ```bash
   cd apps/api/src
   mkdir new-feature
   cd new-feature
   touch new-feature.module.ts
   touch new-feature.service.ts  
   touch new-feature.controller.ts
   ```

2. **Implement service logic**
   ```typescript
   // new-feature.service.ts
   @Injectable()
   export class NewFeatureService {
     constructor(private prisma: PrismaService) {}
     
     async createFeature(data: CreateFeatureDto) {
       return this.prisma.newFeature.create({ data });
     }
   }
   ```

3. **Add controller endpoints**
   ```typescript
   // new-feature.controller.ts
   @Controller('new-feature')
   export class NewFeatureController {
     constructor(private service: NewFeatureService) {}
     
     @Post()
     @UseGuards(JwtAuthGuard)
     async create(@Body() dto: CreateFeatureDto) {
       return this.service.createFeature(dto);
     }
   }
   ```

4. **Register in app module**
   ```typescript
   // app.module.ts
   @Module({
     imports: [
       // ... other modules
       NewFeatureModule,
     ],
   })
   export class AppModule {}
   ```

### Database Changes

1. **Update Prisma schema**
   ```prisma
   // prisma/schema.prisma
   model NewFeature {
     id        String   @id @default(cuid())
     name      String
     createdAt DateTime @default(now())
     @@map("new_features")
   }
   ```

2. **Generate migration**
   ```bash
   npx prisma migrate dev --name add_new_feature
   ```

3. **Update TypeScript types**
   ```bash
   npx prisma generate
   ```

## 🎨 Frontend Development

### Component Development

1. **Create component structure**
   ```bash
   cd apps/web/components
   mkdir new-component
   cd new-component
   touch new-component.tsx
   touch new-component.module.css # if needed
   ```

2. **Component template**
   ```tsx
   // new-component.tsx
   'use client'
   
   interface NewComponentProps {
     title: string;
     onAction?: () => void;
   }
   
   export function NewComponent({ title, onAction }: NewComponentProps) {
     return (
       <div className="p-4">
         <h2 className="text-xl font-bold">{title}</h2>
         {onAction && (
           <button onClick={onAction}>Action</button>
         )}
       </div>
     );
   }
   ```

3. **Add to component index**
   ```tsx
   // components/index.ts
   export { NewComponent } from './new-component/new-component';
   ```

### State Management

Using Zustand for global state:

```typescript
// store/new-store.ts
import { create } from 'zustand';

interface NewStore {
  items: Item[];
  loading: boolean;
  fetchItems: () => Promise<void>;
  addItem: (item: Item) => void;
}

export const useNewStore = create<NewStore>((set, get) => ({
  items: [],
  loading: false,
  
  fetchItems: async () => {
    set({ loading: true });
    try {
      const response = await fetch('/api/items');
      const items = await response.json();
      set({ items, loading: false });
    } catch (error) {
      set({ loading: false });
      // Handle error
    }
  },
  
  addItem: (item) => {
    set((state) => ({ items: [...state.items, item] }));
  },
}));
```

### Styling Guidelines

Using Tailwind CSS with custom design system:

```tsx
// Use consistent spacing
<div className="p-4 m-2 space-y-4">

// House-themed colors
<div className="text-ravenblaze-500 bg-ravenblaze-50">

// Responsive design
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4">

// Dark mode support
<div className="bg-white dark:bg-gray-900">
```

## 🔗 Wallet Integration

### Adding New Wallet Support

1. **Create wallet connector**
   ```typescript
   // lib/wallets/new-wallet.ts
   export class NewWalletConnector implements WalletConnector {
     async detect(): Promise<boolean> {
       return typeof window !== 'undefined' && !!window.newWallet;
     }
     
     async connect(): Promise<string[]> {
       return window.newWallet.requestAccounts();
     }
     
     async signMessage(message: string): Promise<string> {
       return window.newWallet.signMessage(message);
     }
   }
   ```

2. **Register connector**
   ```typescript
   // lib/wallets/index.ts
   export const walletConnectors = {
     xverse: new XverseConnector(),
     unisat: new UnisatConnector(),
     leather: new LeatherConnector(),
     oyl: new OYLConnector(),
     newWallet: new NewWalletConnector(),
   };
   ```

3. **Add to UI**
   ```tsx
   // components/wallet/wallet-connect-modal.tsx
   const wallets = [
     { id: 'xverse', name: 'Xverse', icon: XverseIcon },
     { id: 'unisat', name: 'UniSat', icon: UnisatIcon },
     { id: 'newWallet', name: 'New Wallet', icon: NewWalletIcon },
   ];
   ```

## 📊 Data Provider Integration

### Adding New Data Source

1. **Create provider interface**
   ```typescript
   // data/providers/new-provider.ts
   export class NewDataProvider implements DataProvider {
     constructor(private apiKey: string) {}
     
     async getRuneBalance(address: string): Promise<RuneBalance[]> {
       const response = await fetch(
         `https://api.newprovider.com/runes/${address}`,
         { headers: { 'Authorization': `Bearer ${this.apiKey}` } }
       );
       return response.json();
     }
   }
   ```

2. **Register provider**
   ```typescript
   // data/providers/index.ts
   export const dataProviders = {
     hiro: new HiroProvider(process.env.HIRO_API_KEY),
     unisat: new UnisatProvider(process.env.UNISAT_API_KEY),
     newProvider: new NewDataProvider(process.env.NEW_PROVIDER_API_KEY),
   };
   ```

3. **Add failover logic**
   ```typescript
   // data/data.service.ts
   async getRuneBalances(address: string): Promise<RuneBalance[]> {
     const providers = ['hiro', 'unisat', 'newProvider'];
     
     for (const providerName of providers) {
       try {
         return await this.providers[providerName].getRuneBalance(address);
       } catch (error) {
         console.warn(`Provider ${providerName} failed:`, error);
         continue;
       }
     }
     
     throw new Error('All providers failed');
   }
   ```

## 🔧 Configuration Management

### Environment Variables

```bash
# Development (.env)
NODE_ENV=development
DATABASE_URL=postgresql://platform874:dev_password@localhost:5432/platform874_db
REDIS_URL=redis://localhost:6379

# Test (.env.test)
NODE_ENV=test  
DATABASE_URL=postgresql://platform874:test_password@localhost:5432/platform874_test_db

# Production (.env.production)
NODE_ENV=production
DATABASE_URL=postgresql://username:password@host:port/database
```

### Application Config

```typescript
// config/app.config.ts
export const appConfig = {
  aura: {
    weights: {
      rhs: 0.35,
      ras: 0.15,
      ohs: 0.35,
      oas: 0.10,
      age: 0.03,
      ver: 0.02,
    },
  },
  houses: {
    assignmentCron: '0 0 * * *', // Daily at midnight
    lockPeriod: 7 * 24 * 60 * 60 * 1000, // 7 days
  },
  social: {
    twitter: {
      scanCron: '10 0 * * *', // Daily at 00:10
      pointsPerDay: 15,
    },
  },
};
```

## 🚀 Performance Optimization

### Database Optimization

```sql
-- Add indexes for common queries
CREATE INDEX idx_aura_snapshots_window_score ON aura_snapshots(window, scaled_score DESC);
CREATE INDEX idx_aura_events_wallet_happened ON aura_events(wallet_id, happened_at DESC);
CREATE INDEX idx_wizards_house_updated ON wizards(house, updated_at);
```

### Caching Strategy

```typescript
// Cache configuration
const cacheConfig = {
  leaderboards: 300, // 5 minutes
  wizardProfiles: 60, // 1 minute  
  houseSummary: 300, // 5 minutes
  auraSnapshots: 1800, // 30 minutes
};

// Cache usage
@Cacheable('leaderboard', 300)
async getLeaderboard(window: string) {
  return this.prisma.wizard.findMany(/* ... */);
}
```

### Query Optimization

```typescript
// Efficient pagination
async getLeaderboard(limit: number, cursor?: string) {
  return this.prisma.wizard.findMany({
    take: limit,
    cursor: cursor ? { id: cursor } : undefined,
    orderBy: { auraScore: 'desc' },
    include: {
      wallet: { select: { address: true, verified: true } },
      badges: true,
    },
  });
}
```

## 🐛 Debugging

### API Debugging

```typescript
// Add debug logging
import { Logger } from '@nestjs/common';

@Injectable()
export class MyService {
  private readonly logger = new Logger(MyService.name);
  
  async myMethod() {
    this.logger.debug('Starting method');
    this.logger.error('Error occurred', error.stack);
  }
}
```

### Database Debugging

```bash
# Enable query logging
DATABASE_LOG_LEVEL=debug npm run dev

# View slow queries
docker-compose exec postgres psql -U platform874 -d platform874_db \
  -c "SELECT query, mean_exec_time FROM pg_stat_statements ORDER BY mean_exec_time DESC LIMIT 10;"
```

### Frontend Debugging

```typescript
// Debug API calls
const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

if (process.env.NODE_ENV === 'development') {
  apiClient.interceptors.request.use(request => {
    console.log('API Request:', request);
    return request;
  });
}
```

## 📝 Contributing Guidelines

### Git Workflow

1. **Create feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```

2. **Make commits with conventional format**
   ```bash
   git commit -m "feat(aura): add new scoring component"
   git commit -m "fix(wallet): resolve connection timeout"
   git commit -m "docs(api): update endpoint documentation"
   ```

3. **Push and create PR**
   ```bash
   git push origin feature/amazing-feature
   # Create PR on GitHub
   ```

### Code Standards

- **TypeScript**: Strict mode enabled, no `any` types
- **ESLint**: Must pass without errors
- **Prettier**: Consistent code formatting
- **Tests**: New features must include tests
- **Documentation**: Update README and inline docs

### Pull Request Checklist

- [ ] Code passes all tests
- [ ] Code passes linting
- [ ] Database migrations (if any) are included
- [ ] Documentation is updated
- [ ] PR description explains changes
- [ ] Breaking changes are documented

---

Happy coding! 🚀