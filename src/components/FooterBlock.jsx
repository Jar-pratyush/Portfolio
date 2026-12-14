import { my_email } from '../data/content.js'

export default function FooterBlock() {
  return (
    <footer id="contact" className="foot_block">
      <h2 className="sec_title">Get in touch</h2>
      <a href={`mailto:${my_email}`} className="big_mail">{my_email}</a>
      <p className="foot_small">B.Tech Computer Science and Engineering, Vellore Institute of Technology, 2023–2027</p>
    </footer>
  )
}
