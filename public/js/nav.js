const html = document.documentElement
const btn = document.getElementById('nav-toggler-btn')
const btnClose = document.getElementById('nav-close-btn')

const toggleNavClass = () => {
    if (html.classList.contains('mobile')) {
        html.classList.remove('mobile')
    } else {
        html.classList.add('mobile')
    }
}

btn.addEventListener('click', () => toggleNavClass())
btnClose.addEventListener('click', () => toggleNavClass())