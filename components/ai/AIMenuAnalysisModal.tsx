import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import { useData } from '../../hooks/useData';
import Modal from '../ui/Modal';
// FIX: Import the Card component
import Card from '../ui/Card';
import Chart from '../ui/Chart';
import { Icons } from '../../constants';
import { MenuItem } from '../../types';

interface AnalysisResult {
    plotData: FormattedMenuItem[];
    categorizedItems: {
        stars: FormattedMenuItem[];
        plowHorses: FormattedMenuItem[];
        puzzles: FormattedMenuItem[];
        dogs: FormattedMenuItem[];
    };
    medianPopularity: number;
    medianProfitability: number;
}

interface FormattedMenuItem extends MenuItem {
    popularity: number;
    cost: number;
    profit: number;
    profitability: number;
}

const AIMenuAnalysisModal: React.FC<{ isOpen: boolean; onClose: () => void; }> = ({ isOpen, onClose }) => {
    const { menuItems, orders } = useData();
    const [isLoading, setIsLoading] = useState(true);
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [aiRecommendations, setAiRecommendations] = useState<string>('');

    useEffect(() => {
        if (isOpen) {
            performAnalysis();
        } else {
            // Reset state on close
            setIsLoading(true);
            setAnalysisResult(null);
            setAiRecommendations('');
        }
    }, [isOpen, menuItems, orders]);

    const performAnalysis = async () => {
        setIsLoading(true);
        setAiRecommendations('');

        // 1. Calculate Popularity & Profitability for each item
        const itemSales = orders.flatMap(o => o.items).reduce((acc, item) => {
            acc[item.menuItem.id] = (acc[item.menuItem.id] || 0) + item.quantity;
            return acc;
        }, {} as Record<string, number>);

        const formattedItems: FormattedMenuItem[] = menuItems.map(item => {
            const popularity = itemSales[item.id] || 0;
            // Mock cost for demo purposes. In a real app, this would come from inventory costs.
            const cost = item.price / 3;
            const profit = item.price - cost;
            const profitability = item.price > 0 ? (profit / item.price) * 100 : 0;
            return { ...item, popularity, cost, profit, profitability };
        });

        // 2. Determine medians to create quadrants
        const popularities = formattedItems.map(i => i.popularity).sort((a, b) => a - b);
        const profitabilities = formattedItems.map(i => i.profitability).sort((a, b) => a - b);

        const medianPopularity = popularities.length > 0 ? popularities[Math.floor(popularities.length / 2)] : 0;
        const medianProfitability = profitabilities.length > 0 ? profitabilities[Math.floor(profitabilities.length / 2)] : 0;

        // 3. Categorize items
        const categorizedItems = {
            stars: [] as FormattedMenuItem[],
            plowHorses: [] as FormattedMenuItem[],
            puzzles: [] as FormattedMenuItem[],
            dogs: [] as FormattedMenuItem[],
        };

        formattedItems.forEach(item => {
            if (item.popularity >= medianPopularity && item.profitability >= medianProfitability) {
                categorizedItems.stars.push(item);
            } else if (item.popularity >= medianPopularity && item.profitability < medianProfitability) {
                categorizedItems.plowHorses.push(item);
            } else if (item.popularity < medianPopularity && item.profitability >= medianProfitability) {
                categorizedItems.puzzles.push(item);
            } else {
                categorizedItems.dogs.push(item);
            }
        });
        
        const results = {
            plotData: formattedItems,
            categorizedItems,
            medianPopularity,
            medianProfitability,
        };
        setAnalysisResult(results);

        // 4. Generate AI recommendations
        await generateAIRecommendations(results);

        setIsLoading(false);
    };

    const generateAIRecommendations = async (analysis: AnalysisResult) => {
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            const formatForPrompt = (items: FormattedMenuItem[]) => 
                items.map(i => `${i.name} (Sold: ${i.popularity}, Profit Margin: ${i.profitability.toFixed(1)}%)`).join(', ') || 'None';

            const prompt = `
            You are a restaurant menu engineering consultant. Based on the following menu item analysis, provide actionable recommendations for the restaurant manager.
            The menu is categorized into four groups based on popularity (how many were sold) and profitability (profit margin percentage):
            - Stars: High popularity, high profitability. These are your best items.
            - Plow-horses: High popularity, low profitability. Customers love them but they don't make much money.
            - Puzzles: Low popularity, high profitability. Profitable but don't sell well.
            - Dogs: Low popularity, low profitability. Your worst performers.

            Here is the categorized menu data:
            - Stars: ${formatForPrompt(analysis.categorizedItems.stars)}
            - Plow-horses: ${formatForPrompt(analysis.categorizedItems.plowHorses)}
            - Puzzles: ${formatForPrompt(analysis.categorizedItems.puzzles)}
            - Dogs: ${formatForPrompt(analysis.categorizedItems.dogs)}

            Your task is to provide a brief, high-level summary followed by specific, actionable bullet-point recommendations for each category.
            For Stars, suggest maintaining quality and high visibility.
            For Plow-horses, suggest strategies to increase profitability without hurting sales, like slightly increasing the price or reducing costs by adjusting the recipe.
            For Puzzles, suggest ways to increase popularity, like promotions, better menu descriptions, server suggestions, or better placement on the menu.
            For Dogs, suggest considering removing them from the menu or reinventing the dish if it has potential.

            Keep the tone encouraging and professional. Format the output clearly with headings for each category (e.g., "Stars:") and use bullet points (* or -) for recommendations.
            `;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });

            setAiRecommendations(response.text);

        } catch (error) {
            console.error("Error generating AI recommendations:", error);
            setAiRecommendations("Could not generate AI recommendations at this time. Please check your API key and try again.");
        }
    };
    
    const renderAiRecommendations = () => {
        if (!aiRecommendations && !isLoading) {
            return <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">Could not load recommendations.</p>;
        }
        if (!aiRecommendations && isLoading) {
            return <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 animate-pulse">Generating recommendations...</p>;
        }

        const lines = aiRecommendations.split('\n').filter(line => line.trim() !== '');

        return (
            <div className="mt-2 text-sm text-gray-700 dark:text-gray-300 animate-fade-in space-y-2">
            {lines.map((line, index) => {
                line = line.trim();
                const boldMatch = line.match(/^\*\*(.*)\*\*$/);
                if (boldMatch) {
                    return <p key={index} className="font-bold">{boldMatch[1]}</p>;
                }
                if (line.startsWith('* ') || line.startsWith('- ')) {
                    return <p key={index} className="ml-4 relative pl-4 before:content-['•'] before:absolute before:left-0">{line.substring(2)}</p>;
                }
                if (line.endsWith(':') && line.length < 50) {
                    return <p key={index} className="font-semibold text-base mt-3">{line}</p>;
                }
                return <p key={index}>{line}</p>;
            })}
            </div>
        );
    };

    const renderContent = () => {
        if (isLoading || !analysisResult) {
            return (
                <div className="flex flex-col items-center justify-center h-[70vh]">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary-500 mb-4"></div>
                    <p className="text-lg text-gray-600 dark:text-gray-300">Analyzing your menu performance...</p>
                </div>
            );
        }

        const { categorizedItems, medianPopularity, medianProfitability } = analysisResult;
        
        const scatterData = {
            Stars: categorizedItems.stars,
            'Plow-horses': categorizedItems.plowHorses,
            Puzzles: categorizedItems.puzzles,
            Dogs: categorizedItems.dogs,
        };

        return (
            <div className="space-y-6">
                <Card title="Menu Performance Matrix">
                   <Chart 
                        type="scatter"
                        data={analysisResult.plotData}
                        scatterData={scatterData}
                        categoryKey="popularity"
                        dataKey="profitability"
                        zKey="name"
                        xAxisLabel="Popularity (Units Sold)"
                        yAxisLabel="Profitability"
                        domain={[0, 'auto']}
                        referenceLines={[
                            { x: medianPopularity, label: `Median Popularity (${medianPopularity})` },
                            { y: medianProfitability, label: `Median Profitability (${medianProfitability.toFixed(1)}%)` },
                        ]}
                   />
                </Card>

                <Card>
                    <div className="flex items-start space-x-4">
                        <Icons.sparkle className="w-8 h-8 text-primary-500 flex-shrink-0"/>
                        <div className="flex-grow">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">AI Recommendations</h3>
                             {renderAiRecommendations()}
                        </div>
                    </div>
                </Card>
            </div>
        );
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="AI Menu Engineering Analysis" size="xl">
            {renderContent()}
        </Modal>
    );
};

export default AIMenuAnalysisModal;