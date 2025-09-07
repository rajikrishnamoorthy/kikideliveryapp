import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { useAuth, useAdmin } from '../../contexts';
import {
  CommandCenterScreen,
  SLAConsoleScreen,
  CapacityBoardScreen,
  MenuSubsScreen,
  OrderDetailScreen,
  CommsTemplatesScreen,
  PlanViewerScreen,
  SettingsScreen,
} from '../../screens/admin';

const Stack = createStackNavigator();

export function AdminNavigator() {
  const { state: authState } = useAuth();
  const { hasPermission } = useAdmin();

  // Check if user has admin access
  const hasAdminAccess = authState.isAuthenticated && 
    authState.user && 
    'role' in authState.user && 
    ['ops_lead', 'dispatcher', 'vendor_mgr', 'viewer'].includes((authState.user as any).role);

  if (!hasAdminAccess) {
    return null; // Don't render admin navigation if user doesn't have access
  }

  return (
    <Stack.Navigator
      initialRouteName="CommandCenter"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#007AFF',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen
        name="CommandCenter"
        component={CommandCenterScreen}
        options={{ title: 'Command Center' }}
      />
      <Stack.Screen
        name="SLAConsole"
        component={SLAConsoleScreen}
        options={{ title: 'SLA Console' }}
      />
      <Stack.Screen
        name="CapacityBoard"
        component={CapacityBoardScreen}
        options={{ title: 'Capacity Board' }}
      />
      <Stack.Screen
        name="MenuSubs"
        component={MenuSubsScreen}
        options={{ title: 'Menu & Substitutions' }}
      />
      <Stack.Screen
        name="OrderDetail"
        component={OrderDetailScreen}
        options={{ title: 'Order Detail' }}
      />
      <Stack.Screen
        name="CommsTemplates"
        component={CommsTemplatesScreen}
        options={{ title: 'Communications' }}
      />
      <Stack.Screen
        name="PlanViewer"
        component={PlanViewerScreen}
        options={{ title: 'Plan Viewer' }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ title: 'Settings & Roles' }}
      />
    </Stack.Navigator>
  );
} 