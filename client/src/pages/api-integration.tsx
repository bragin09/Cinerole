import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Code, Database, Terminal, CheckCircle, Clock, XCircle } from "lucide-react";

export default function ApiIntegration() {
  const [selectedEndpoint, setSelectedEndpoint] = useState<string | null>(null);

  const endpoints = [
    { method: "GET", path: "/api/v1/stories", description: "Fetch all available stories" },
    { method: "POST", path: "/api/v1/stories/{id}/decisions", description: "Submit a player decision" },
    { method: "GET", path: "/api/v1/player/{id}/progress", description: "Get player progress" },
    { method: "PUT", path: "/api/v1/player/{id}/state", description: "Update player state" },
  ];

  const integrationStatus = [
    { name: "Player Profiles", status: "connected", icon: CheckCircle },
    { name: "Story States", status: "connected", icon: CheckCircle },
    { name: "Analytics", status: "pending", icon: Clock },
    { name: "Webhooks", status: "error", icon: XCircle },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "connected": return "text-green-400";
      case "pending": return "text-yellow-400";
      case "error": return "text-red-400";
      default: return "text-gray-400";
    }
  };

  const getMethodColor = (method: string) => {
    switch (method) {
      case "GET": return "bg-green-600";
      case "POST": return "bg-blue-600";
      case "PUT": return "bg-yellow-600";
      case "DELETE": return "bg-red-600";
      default: return "bg-gray-600";
    }
  };

  const exampleCode = `// Initialize CineRole API Client
const cineRole = new CineRoleAPI({
  apiKey: process.env.CINEROLE_API_KEY,
  baseURL: 'https://api.cinerole.com/v1'
});

// Start a new story session
const session = await cineRole.stories.start({
  movieId: 'maltese-falcon',
  playerId: 'user-123'
});

// Handle player decisions
const decision = await cineRole.decisions.submit({
  sessionId: session.id,
  choiceId: 'confront-woman',
  timestamp: Date.now()
});

// Get story state
const state = await cineRole.player.getState(playerId);
console.log('Player progress:', state.progressPercentage);`;

  return (
    <div className="min-h-screen py-12 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-cinematic text-cinema-gold mb-4">Technical Integration</h1>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Integrate CineRole's interactive storytelling capabilities into your applications
            with our comprehensive API and data integration tools.
          </p>
        </div>

        <Tabs defaultValue="endpoints" className="space-y-8">
          <TabsList className="grid w-full grid-cols-3 bg-cinema-charcoal">
            <TabsTrigger value="endpoints" className="data-[state=active]:bg-cinema-gold data-[state=active]:text-cinema-black">
              API Endpoints
            </TabsTrigger>
            <TabsTrigger value="integration" className="data-[state=active]:bg-cinema-gold data-[state=active]:text-cinema-black">
              Data Integration
            </TabsTrigger>
            <TabsTrigger value="examples" className="data-[state=active]:bg-cinema-gold data-[state=active]:text-cinema-black">
              Code Examples
            </TabsTrigger>
          </TabsList>

          <TabsContent value="endpoints">
            <Card className="bg-cinema-charcoal border-gray-800">
              <CardHeader>
                <CardTitle className="text-cinema-gold flex items-center">
                  <Code className="w-5 h-5 mr-2" />
                  API Endpoints
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {endpoints.map((endpoint, index) => (
                    <div 
                      key={index}
                      className="flex items-center space-x-4 p-3 bg-cinema-black rounded-lg hover:bg-gray-800 transition-colors cursor-pointer"
                      onClick={() => setSelectedEndpoint(endpoint.path)}
                    >
                      <Badge className={`${getMethodColor(endpoint.method)} text-white`}>
                        {endpoint.method}
                      </Badge>
                      <code className="text-gray-300 font-mono flex-1">{endpoint.path}</code>
                      <span className="text-gray-400 text-sm">{endpoint.description}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-6">
                  <Button className="bg-cinema-gold text-cinema-black hover:bg-yellow-500">
                    View Full Documentation
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="integration">
            <Card className="bg-cinema-charcoal border-gray-800">
              <CardHeader>
                <CardTitle className="text-cinema-gold flex items-center">
                  <Database className="w-5 h-5 mr-2" />
                  Data Integration Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {integrationStatus.map((item, index) => {
                    const StatusIcon = item.icon;
                    return (
                      <div 
                        key={index}
                        className="flex items-center justify-between p-4 bg-cinema-black rounded-lg"
                      >
                        <span className="text-gray-300 font-medium">{item.name}</span>
                        <div className="flex items-center space-x-2">
                          <StatusIcon className={`w-5 h-5 ${getStatusColor(item.status)}`} />
                          <span className={`text-sm capitalize ${getStatusColor(item.status)}`}>
                            {item.status}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-6 space-y-4">
                  <h3 className="text-lg font-semibold text-cinema-gold">Integration Features</h3>
                  <ul className="space-y-2 text-gray-300">
                    <li className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-400 mr-2" />
                      Real-time story state synchronization
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-400 mr-2" />
                      Player decision tracking and analytics
                    </li>
                    <li className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-400 mr-2" />
                      Emotional impact measurement
                    </li>
                    <li className="flex items-center">
                      <Clock className="w-4 h-4 text-yellow-400 mr-2" />
                      Custom story content integration
                    </li>
                  </ul>
                </div>

                <div className="mt-6">
                  <Button className="bg-cinema-gold text-cinema-black hover:bg-yellow-500">
                    Configure Integration
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="examples">
            <Card className="bg-cinema-charcoal border-gray-800">
              <CardHeader>
                <CardTitle className="text-cinema-gold flex items-center">
                  <Terminal className="w-5 h-5 mr-2" />
                  Integration Examples
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-cinema-black rounded-lg p-4 overflow-x-auto">
                  <pre className="text-gray-300 text-sm">
                    <code>{exampleCode}</code>
                  </pre>
                </div>

                <div className="mt-6 space-y-4">
                  <h3 className="text-lg font-semibold text-cinema-gold">SDK Installation</h3>
                  <div className="bg-cinema-black rounded-lg p-4">
                    <code className="text-gray-300">
                      npm install @cinerole/sdk
                    </code>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  <h3 className="text-lg font-semibold text-cinema-gold">Environment Setup</h3>
                  <div className="bg-cinema-black rounded-lg p-4">
                    <code className="text-gray-300">
                      CINEROLE_API_KEY=your_api_key_here<br/>
                      CINEROLE_WEBHOOK_SECRET=your_webhook_secret
                    </code>
                  </div>
                </div>

                <div className="mt-6">
                  <Button className="bg-cinema-gold text-cinema-black hover:bg-yellow-500 mr-4">
                    Download SDK
                  </Button>
                  <Button variant="outline" className="border-cinema-gold text-cinema-gold hover:bg-cinema-gold hover:text-cinema-black">
                    View Examples Repository
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
