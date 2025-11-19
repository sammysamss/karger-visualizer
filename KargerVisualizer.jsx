import React, { useState, useEffect } from 'react';
import { Send, RotateCcw } from 'lucide-react';

const KargerVisualizer = () => {
  const [stepData, setStepData] = useState('');
  const [explanation, setExplanation] = useState('Enter step parameters in JSON format to see the explanation and visualization.');
  const [currentStep, setCurrentStep] = useState(null);
  const [error, setError] = useState('');
  const [graph, setGraph] = useState({ nodes: [], edges: [] });
  const [highlightEdge, setHighlightEdge] = useState(null);

  const generateExplanation = (data) => {
    const { step, edgeChosen, remainingNodes } = data;
    const [u, v] = edgeChosen;
    
    if (remainingNodes === 2) {
      return `Final Step ${step}: The algorithm merged nodes ${u} and ${v}, leaving only 2 supernodes. The remaining edges between these supernodes represent a candidate minimum cut. To find the true minimum cut, we'd run this randomized algorithm multiple times and take the smallest result.`;
    }
    
    return `Step ${step}: The algorithm randomly chose the edge between nodes ${u} and ${v}. These two nodes are now merged into a single supernode, reducing the graph to ${remainingNodes} total nodes. This contraction brings us closer to identifying a minimum cut. Next, another random edge will be selected.`;
  };

  const updateGraph = (data) => {
    const { edgeChosen, remainingNodes, nodes, edges } = data;
    
    // If nodes and edges provided, use them directly
    if (nodes && edges) {
      setGraph({ nodes, edges });
      setHighlightEdge(edgeChosen);
      return;
    }
    
    // Otherwise, generate a simple graph visualization
    // This creates a basic graph with the remaining nodes
    const nodeList = [];
    const edgeList = [];
    
    // Create nodes based on remaining count
    for (let i = 0; i < remainingNodes; i++) {
      nodeList.push(`Node${i + 1}`);
    }
    
    // Create some sample edges
    for (let i = 0; i < remainingNodes - 1; i++) {
      edgeList.push([nodeList[i], nodeList[i + 1]]);
    }
    if (remainingNodes > 2) {
      edgeList.push([nodeList[0], nodeList[remainingNodes - 1]]);
    }
    
    setGraph({ nodes: nodeList, edges: edgeList });
    setHighlightEdge(edgeChosen);
  };

  const handleSubmit = () => {
    setError('');
    try {
      const parsed = JSON.parse(stepData);
      
      // Validate input
      if (!parsed.step || !parsed.edgeChosen || !parsed.remainingNodes) {
        setError('Missing required fields: step, edgeChosen, remainingNodes');
        return;
      }
      
      if (!Array.isArray(parsed.edgeChosen) || parsed.edgeChosen.length !== 2) {
        setError('edgeChosen must be an array with 2 node names');
        return;
      }
      
      setCurrentStep(parsed);
      const exp = generateExplanation(parsed);
      setExplanation(exp);
      updateGraph(parsed);
      
    } catch (e) {
      setError('Invalid JSON format. Please check your input.');
    }
  };

  const handleReset = () => {
    setStepData('');
    setCurrentStep(null);
    setError('');
    setGraph({ nodes: [], edges: [] });
    setHighlightEdge(null);
    setExplanation('Enter step parameters in JSON format to see the explanation and visualization.');
  };

  const getNodePosition = (node, index, total) => {
    const radius = 120;
    const angle = (index * 2 * Math.PI) / total - Math.PI / 2;
    const x = 200 + radius * Math.cos(angle);
    const y = 200 + radius * Math.sin(angle);
    return { x, y };
  };

  const isEdgeHighlighted = (edge) => {
    if (!highlightEdge) return false;
    const [a, b] = edge;
    const [h1, h2] = highlightEdge;
    return (a === h1 && b === h2) || (a === h2 && b === h1);
  };

  const exampleInputs = [
    { 
      step: 1, 
      edgeChosen: ["A", "B"], 
      remainingNodes: 4,
      nodes: ["A", "B", "C", "D"],
      edges: [["A", "B"], ["A", "C"], ["B", "C"], ["B", "D"], ["C", "D"]]
    },
    { 
      step: 2, 
      edgeChosen: ["AB", "C"], 
      remainingNodes: 3,
      nodes: ["AB", "C", "D"],
      edges: [["AB", "C"], ["AB", "D"], ["C", "D"], ["AB", "D"]]
    },
    { 
      step: 3, 
      edgeChosen: ["ABC", "D"], 
      remainingNodes: 2,
      nodes: ["ABC", "D"],
      edges: [["ABC", "D"], ["ABC", "D"], ["ABC", "D"]]
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Karger's Min Cut Algorithm Visualizer
          </h1>
          <p className="text-gray-600 mb-8">
            Provide step parameters to see live graph visualization and explanations
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Input and Explanation */}
            <div className="space-y-6">
              <div className="bg-gray-50 rounded-xl p-6">
                <h2 className="text-xl font-semibold mb-4 text-gray-700">
                  Step Parameters
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      JSON Input
                    </label>
                    <textarea
                      value={stepData}
                      onChange={(e) => setStepData(e.target.value)}
                      placeholder='{"step": 1, "edgeChosen": ["A", "B"], "remainingNodes": 4, "nodes": ["A", "B", "C", "D"], "edges": [["A", "B"], ["B", "C"]]}'
                      className="w-full h-40 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                    />
                  </div>

                  {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                      {error}
                    </div>
                  )}

                  <div className="flex gap-3">
                    <button
                      onClick={handleSubmit}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
                    >
                      <Send size={20} />
                      Visualize
                    </button>
                    
                    <button
                      onClick={handleReset}
                      className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors"
                    >
                      <RotateCcw size={20} />
                      Reset
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick Examples */}
              <div className="bg-indigo-50 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-3 text-gray-700">
                  Quick Examples
                </h3>
                <div className="space-y-2">
                  {exampleInputs.map((example, idx) => (
                    <button
                      key={idx}
                      onClick={() => setStepData(JSON.stringify(example, null, 2))}
                      className="w-full text-left px-4 py-2 bg-white hover:bg-indigo-100 rounded-lg text-sm transition-colors"
                    >
                      <div className="font-semibold text-gray-800">Step {example.step}</div>
                      <div className="text-gray-600 font-mono text-xs">
                        {example.edgeChosen[0]} ↔ {example.edgeChosen[1]} ({example.remainingNodes} nodes left)
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Explanation */}
              <div className="bg-blue-50 rounded-xl p-6">
                <h2 className="text-xl font-semibold mb-4 text-gray-700">
                  Explanation
                  {currentStep && (
                    <span className="ml-2 text-base font-normal text-gray-600">
                      (Step {currentStep.step})
                    </span>
                  )}
                </h2>
                <p className="text-gray-700 leading-relaxed">
                  {explanation}
                </p>
              </div>
            </div>

            {/* Right: Graph Visualization */}
            <div className="space-y-6">
              <div className="bg-gray-50 rounded-xl p-6">
                <h2 className="text-xl font-semibold mb-4 text-gray-700">
                  Graph Visualization
                </h2>
                
                {graph.nodes.length === 0 ? (
                  <div className="flex items-center justify-center h-96 bg-white rounded-lg border-2 border-dashed border-gray-300">
                    <p className="text-gray-400 text-center px-8">
                      Enter step parameters and click "Visualize" to see the graph
                    </p>
                  </div>
                ) : (
                  <svg width="400" height="400" className="border border-gray-200 rounded-lg bg-white">
                    {/* Draw edges */}
                    {graph.edges.map((edge, idx) => {
                      const [u, v] = edge;
                      const uIdx = graph.nodes.indexOf(u);
                      const vIdx = graph.nodes.indexOf(v);
                      if (uIdx === -1 || vIdx === -1) return null;
                      const posU = getNodePosition(u, uIdx, graph.nodes.length);
                      const posV = getNodePosition(v, vIdx, graph.nodes.length);
                      const highlighted = isEdgeHighlighted(edge);
                      return (
                        <line
                          key={idx}
                          x1={posU.x}
                          y1={posU.y}
                          x2={posV.x}
                          y2={posV.y}
                          stroke={highlighted ? "#ef4444" : "#94a3b8"}
                          strokeWidth={highlighted ? "4" : "2"}
                          opacity={highlighted ? "1" : "0.6"}
                        />
                      );
                    })}
                    
                    {/* Draw nodes */}
                    {graph.nodes.map((node, idx) => {
                      const pos = getNodePosition(node, idx, graph.nodes.length);
                      const isSuper = node.length > 2 || node.includes('{');
                      const isInHighlight = highlightEdge && highlightEdge.includes(node);
                      return (
                        <g key={node}>
                          <circle
                            cx={pos.x}
                            cy={pos.y}
                            r={isSuper ? 35 : 28}
                            fill={isInHighlight ? "#f59e0b" : (isSuper ? "#8b5cf6" : "#3b82f6")}
                            stroke="#1e293b"
                            strokeWidth="3"
                          />
                          <text
                            x={pos.x}
                            y={pos.y}
                            textAnchor="middle"
                            dy=".3em"
                            fill="white"
                            fontSize={isSuper ? 11 : 14}
                            fontWeight="bold"
                          >
                            {node}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                )}

                <div className="mt-4 flex flex-wrap gap-3 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-blue-500"></div>
                    <span className="text-gray-600">Original Node</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-purple-500"></div>
                    <span className="text-gray-600">Supernode</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full bg-amber-500"></div>
                    <span className="text-gray-600">Selected Node</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-1 bg-red-500"></div>
                    <span className="text-gray-600">Selected Edge</span>
                  </div>
                </div>
              </div>

              {/* Current Step Info */}
              {currentStep && (
                <div className="bg-green-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold mb-3 text-gray-700">
                    Current Step Details
                  </h3>
                  <div className="space-y-2 text-gray-600">
                    <p><strong>Step Number:</strong> {currentStep.step}</p>
                    <p><strong>Edge Merged:</strong> {currentStep.edgeChosen[0]} ↔ {currentStep.edgeChosen[1]}</p>
                    <p><strong>Remaining Nodes:</strong> {currentStep.remainingNodes}</p>
                    <p><strong>Total Edges:</strong> {graph.edges.length}</p>
                    <p><strong>Status:</strong> {currentStep.remainingNodes === 2 ? '✓ Complete' : '⟳ In Progress'}</p>
                  </div>
                </div>
              )}

              {/* Input Format Guide */}
              <div className="bg-purple-50 rounded-xl p-6">
                <h3 className="text-lg font-semibold mb-3 text-gray-700">
                  Input Format
                </h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <p><strong>step:</strong> Current step number</p>
                  <p><strong>edgeChosen:</strong> [node1, node2]</p>
                  <p><strong>remainingNodes:</strong> Nodes left</p>
                  <p><strong>nodes:</strong> Array of node names (optional)</p>
                  <p><strong>edges:</strong> Array of [node1, node2] pairs (optional)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KargerVisualizer;