import { Component, type ReactNode } from 'react'

/** If anything ever breaks, show a friendly reload button instead of a blank page. */
export default class Safe extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false }
  static getDerivedStateFromError() { return { broken: true } }
  render() {
    if (!this.state.broken) return this.props.children
    return (
      <div className="card mx-auto mt-16 max-w-md p-8 text-center">
        <p className="font-display text-2xl font-extrabold">Oops! Something tripped. · صار خلل بسيط</p>
        <button className="btn mt-4 bg-orange text-white" onClick={() => location.reload()}>↻ Reload · أعد التحميل</button>
      </div>
    )
  }
}
