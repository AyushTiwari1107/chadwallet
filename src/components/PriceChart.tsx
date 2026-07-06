import React, {useMemo} from 'react';
import {View, Text, Dimensions} from 'react-native';
import {PricePoint} from '../types';
import {formatUsd} from '../utils/formatters';

interface PriceChartProps {
  data: PricePoint[];
  isPositive: boolean;
}

const CHART_HEIGHT = 200;
const CHART_WIDTH = Dimensions.get('window').width - 32;

export default function PriceChart({data, isPositive}: PriceChartProps) {
  const chartPath = useMemo(() => {
    if (!data || data.length < 2) return null;

    const prices = data.map(d => d.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice || 1;

    const points = data.map((point, index) => {
      const x = (index / (data.length - 1)) * CHART_WIDTH;
      const y = CHART_HEIGHT - ((point.price - minPrice) / priceRange) * (CHART_HEIGHT - 20);
      return {x, y};
    });

    return points;
  }, [data]);

  if (!data || data.length < 2) {
    return (
      <View
        className="bg-chad-card rounded-2xl border border-chad-border items-center justify-center"
        style={{height: CHART_HEIGHT}}>
        <Text className="text-chad-text-muted text-sm">
          No chart data available
        </Text>
      </View>
    );
  }

  // Simple SVG-like rendering using Views
  // For production, use react-native-wagmi-charts or victory-native
  const prices = data.map(d => d.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);

  return (
    <View className="bg-chad-card rounded-2xl border border-chad-border p-4">
      {/* Price range */}
      <View className="flex-row justify-between mb-2">
        <Text className="text-chad-text-muted text-xs">
          H: {formatUsd(maxPrice)}
        </Text>
        <Text className="text-chad-text-muted text-xs">
          L: {formatUsd(minPrice)}
        </Text>
      </View>

      {/* Chart visualization - simplified bar chart representation */}
      <View className="flex-row items-end" style={{height: CHART_HEIGHT - 40}}>
        {data.length > 0 &&
          sampleData(data, 40).map((point, index) => {
            const height =
              ((point.price - minPrice) / (maxPrice - minPrice || 1)) *
                (CHART_HEIGHT - 60) +
              10;
            return (
              <View
                key={index}
                className="flex-1 mx-px rounded-t-sm"
                style={{
                  height,
                  backgroundColor: isPositive
                    ? 'rgba(16, 185, 129, 0.6)'
                    : 'rgba(239, 68, 68, 0.6)',
                }}
              />
            );
          })}
      </View>

      {/* Time labels */}
      <View className="flex-row justify-between mt-2">
        <Text className="text-chad-text-muted text-[10px]">
          {formatTime(data[0]?.timestamp)}
        </Text>
        <Text className="text-chad-text-muted text-[10px]">
          {formatTime(data[Math.floor(data.length / 2)]?.timestamp)}
        </Text>
        <Text className="text-chad-text-muted text-[10px]">
          {formatTime(data[data.length - 1]?.timestamp)}
        </Text>
      </View>
    </View>
  );
}

// Sample data points for chart bars
function sampleData(data: PricePoint[], maxBars: number): PricePoint[] {
  if (data.length <= maxBars) return data;
  const step = Math.ceil(data.length / maxBars);
  return data.filter((_, i) => i % step === 0);
}

function formatTime(timestamp?: number): string {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  return `${date.getHours().toString().padStart(2, '0')}:${date
    .getMinutes()
    .toString()
    .padStart(2, '0')}`;
}
