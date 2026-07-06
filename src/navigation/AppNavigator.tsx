import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {View, Text} from 'react-native';
import {useAuth} from '../context/AuthContext';
import {RootStackParamList, MainTabParamList} from '../types';
import {COLORS} from '../utils/constants';

import AuthScreen from '../screens/AuthScreen';
import TrendingScreen from '../screens/TrendingScreen';
import TokenDetailScreen from '../screens/TokenDetailScreen';
import PortfolioScreen from '../screens/PortfolioScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function TabIcon({name, focused}: {name: string; focused: boolean}) {
  const icons: Record<string, string> = {
    Trending: '🔥',
    Portfolio: '💰',
  };
  return (
    <View className="items-center justify-center">
      <Text className="text-lg">{icons[name] || '•'}</Text>
      <Text
        className={`text-[10px] mt-0.5 ${
          focused ? 'text-chad-purple' : 'text-chad-text-muted'
        }`}>
        {name}
      </Text>
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.card,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: 70,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarShowLabel: false,
        tabBarActiveTintColor: COLORS.purple,
        tabBarInactiveTintColor: COLORS.textMuted,
      }}>
      <Tab.Screen
        name="Trending"
        component={TrendingScreen}
        options={{
          tabBarIcon: ({focused}) => <TabIcon name="Trending" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Portfolio"
        component={PortfolioScreen}
        options={{
          tabBarIcon: ({focused}) => <TabIcon name="Portfolio" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const {isAuthenticated, isLoading} = useAuth();

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-chad-bg">
        <Text className="text-chad-purple text-2xl font-bold">ChadWallet</Text>
        <Text className="text-chad-text-secondary mt-2">Loading...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer
      theme={{
        dark: true,
        colors: {
          primary: COLORS.purple,
          background: COLORS.bg,
          card: COLORS.card,
          text: COLORS.text,
          border: COLORS.border,
          notification: COLORS.purple,
        },
        fonts: {
          regular: {
            fontFamily: 'System',
            fontWeight: '400',
          },
          medium: {
            fontFamily: 'System',
            fontWeight: '500',
          },
          bold: {
            fontFamily: 'System',
            fontWeight: '700',
          },
          heavy: {
            fontFamily: 'System',
            fontWeight: '900',
          },
        },
      }}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}>
        {!isAuthenticated ? (
          <Stack.Screen name="Auth" component={AuthScreen} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen
              name="TokenDetail"
              component={TokenDetailScreen}
              options={{
                headerShown: true,
                headerStyle: {backgroundColor: COLORS.bg},
                headerTintColor: COLORS.text,
                headerBackTitle: 'Back',
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
