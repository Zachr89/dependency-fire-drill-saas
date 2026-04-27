interface PackageAnalysis {
  name: string;
  version: string;
  riskLevel: 'critical' | 'high' | 'medium' | 'low' | 'safe';
  risks: string[];
  blastRadius: number;
  capabilities: {
    filesystem: boolean;
    network: boolean;
    eval: boolean;
    native: boolean;
    childProcess: boolean;
  };
}

interface DependencyGraph {
  nodes: Array<{
    id: string;
    name: string;
    version: string;
    riskLevel: string;
    directDependency: boolean;
  }>;
  edges: Array<{
    source: string;
    target: string;
  }>;
}

export async function analyzeRepository(
  owner: string,
  repo: string,
  commitSha: string,
  octokit: any
): Promise<{
  packages: PackageAnalysis[];
  graph: DependencyGraph;
  summary: {
    total: number;
    critical: number;
    high: number;
    medium: number;
    low: number;
    safe: number;
  };
}> {
  try {
    // Fetch package.json
    const { data: packageJsonContent } = await octokit.rest.repos.getContent({
      owner,
      repo,
      path: 'package.json',
      ref: commitSha,
    });

    const packageJson = JSON.parse(
      Buffer.from((packageJsonContent as any).content, 'base64').toString()
    );

    const dependencies = {
      ...packageJson.dependencies,
      ...packageJson.devDependencies,
    };

    // Analyze each dependency
    const packages: PackageAnalysis[] = await Promise.all(
      Object.entries(dependencies).map(async ([name, version]) =>
        analyzePackage(name, version as string)
      )
    );

    // Build dependency graph
    const graph = buildDependencyGraph(packages, dependencies);

    // Calculate summary
    const summary = {
      total: packages.length,
      critical: packages.filter(p => p.riskLevel === 'critical').length,
      high: packages.filter(p => p.riskLevel === 'high').length,
      medium: packages.filter(p => p.riskLevel === 'medium').length,
      low: packages.filter(p => p.riskLevel === 'low').length,
      safe: packages.filter(p => p.riskLevel === 'safe').length,
    };

    return { packages, graph, summary };
  } catch (error) {
    console.error('Analysis error:', error);
    throw new Error('Failed to analyze repository');
  }
}

async function analyzePackage(name: string, version: string): Promise<PackageAnalysis> {
  // In production, this would:
  // 1. Fetch package from npm registry
  // 2. Run static analysis on source code
  // 3. Check against known vulnerability databases
  // 4. Analyze permissions/capabilities
  
  // For now, we use heuristics based on common patterns
  const risks: string[] = [];
  const capabilities = {
    filesystem: false,
    network: false,
    eval: false,
    native: false,
    childProcess: false,
  };

  // High-risk patterns (mock implementation)
  const highRiskPackages = ['eval', 'vm2', 'node-pty', 'keytar'];
  const networkPackages = ['axios', 'node-fetch', 'request', 'got', 'superagent'];
  const fsPackages = ['fs-extra', 'rimraf', 'del', 'glob'];
  const nativePackages = ['node-gyp', 'node-pre-gyp', 'nan'];

  if (highRiskPackages.some(p => name.includes(p))) {
    capabilities.eval = true;
    risks.push('Code execution capabilities detected');
  }

  if (networkPackages.some(p => name.includes(p))) {
    capabilities.network = true;
    risks.push('Network access detected');
  }

  if (fsPackages.some(p => name.includes(p)) || name.includes('fs')) {
    capabilities.filesystem = true;
    risks.push('File system access detected');
  }

  if (nativePackages.some(p => name.includes(p))) {
    capabilities.native = true;
    risks.push('Native code execution');
  }

  if (name.includes('exec') || name.includes('spawn') || name.includes('child')) {
    capabilities.childProcess = true;
    risks.push('Child process spawning');
  }

  // Calculate risk level
  let riskLevel: PackageAnalysis['riskLevel'] = 'safe';
  const riskCount = Object.values(capabilities).filter(Boolean).length;

  if (capabilities.eval || capabilities.childProcess) {
    riskLevel = 'critical';
  } else if (riskCount >= 3) {
    riskLevel = 'high';
  } else if (riskCount === 2) {
    riskLevel = 'medium';
  } else if (riskCount === 1) {
    riskLevel = 'low';
  }

  // Mock blast radius (would be calculated from actual dependency tree)
  const blastRadius = Math.floor(Math.random() * 50) + 1;

  return {
    name,
    version,
    riskLevel,
    risks: risks.length > 0 ? risks : ['No obvious risks detected'],
    blastRadius,
    capabilities,
  };
}

function buildDependencyGraph(
  packages: PackageAnalysis[],
  directDeps: Record<string, string>
): DependencyGraph {
  const nodes = packages.map(pkg => ({
    id: pkg.name,
    name: pkg.name,
    version: pkg.version,
    riskLevel: pkg.riskLevel,
    directDependency: pkg.name in directDeps,
  }));

  // Mock edges (in production, would parse actual dependency tree)
  const edges: Array<{ source: string; target: string }> = [];
  const directDepNames = Object.keys(directDeps);

  packages.forEach((pkg, i) => {
    if (!directDepNames.includes(pkg.name)) {
      // Connect transitive deps to random direct deps
      const randomDirect = directDepNames[Math.floor(Math.random() * directDepNames.length)];
      if (randomDirect) {
        edges.push({ source: randomDirect, target: pkg.name });
      }
    }
  });

  return { nodes, edges };
}
