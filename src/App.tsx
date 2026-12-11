import React from 'react'
import { Route, Switch, useLocation } from 'wouter'
import { ThemeProvider } from '@/components/ThemeProvider'
import { Layout } from '@/components/Layout'
import Editor from '@/pages/Editor'
import Preview from '@/pages/Preview'
import Export from '@/pages/Export'
import type { InvoiceConfig } from '@/types'
import { getDefaultConfig } from '@/utils/invoice'

export default function App() {
  const [config, setConfig] = React.useState<InvoiceConfig>(getDefaultConfig())
  const [location] = useLocation()

  return (
    <ThemeProvider>
      <Layout>
        <Switch location={location}>
          <Route path="/">
            <Editor config={config} onConfigChange={setConfig} />
          </Route>
          <Route path="/preview">
            <Preview config={config} />
          </Route>
          <Route path="/export">
            <Export config={config} />
          </Route>
        </Switch>
      </Layout>
    </ThemeProvider>
  )
}
