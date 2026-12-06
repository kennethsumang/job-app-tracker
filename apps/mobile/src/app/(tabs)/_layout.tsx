import { Link, Tabs } from 'expo-router'
import { SymbolView } from 'expo-symbols'
import { Pressable } from 'react-native'
import { useClientOnlyValue } from '@/shared/hooks/use-client-only-value'
import { useAppTheme } from '@/theme/use-app-theme'

export default function TabLayout() {
  const { colors } = useAppTheme()

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tint,
        tabBarInactiveTintColor: colors.tabIconDefault,
        headerShown: useClientOnlyValue(false, true),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Applications',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{
                ios: 'briefcase',
                android: 'work',
                web: 'work',
              }}
              tintColor={color}
              size={24}
            />
          ),
          headerRight: () => (
            <Link href="/modal" asChild>
              <Pressable style={{ marginRight: 15 }}>
                {({ pressed }) => (
                  <SymbolView
                    name={{ ios: 'info.circle', android: 'info', web: 'info' }}
                    size={24}
                    tintColor={colors.textPrimary}
                    style={{ opacity: pressed ? 0.5 : 1 }}
                  />
                )}
              </Pressable>
            </Link>
          ),
        }}
      />
      <Tabs.Screen
        name="two"
        options={{
          title: 'Overview',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{
                ios: 'list.bullet.rectangle',
                android: 'dashboard',
                web: 'dashboard',
              }}
              tintColor={color}
              size={24}
            />
          ),
        }}
      />
    </Tabs>
  )
}
