// ```javascript
import { configured, listItems } from './backend.js';

// ==========================================
// 1. MOBILE NAVIGATION
// ==========================================

const menu = document.querySelector('#menu');
const nav = document.querySelector('#nav');

menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
});

nav.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
        nav.classList.remove('open');
        menu.setAttribute('aria-expanded', 'false');
    });
});


// ==========================================
// 2. GALLERY FILTERS
// ==========================================

document.querySelectorAll('.filter').forEach(button => {

    button.addEventListener('click', () => {

        document.querySelectorAll('.filter').forEach(item => {
            item.classList.toggle('active', item === button);
            item.setAttribute(
                'aria-pressed',
                String(item === button)
            );
        });

        document.querySelectorAll('.art').forEach(item => {
            item.hidden =
                button.dataset.filter !== 'All work' &&
                item.dataset.category !== button.dataset.filter;
        });

    });

});


// ==========================================
// 3. ARTWORK LIGHTBOX
// ==========================================

const dialog = document.querySelector('#lightbox');

document.querySelectorAll('.art').forEach(button => {

    button.addEventListener('click', () => {

        const image = document.querySelector('#large');

        image.src = button.dataset.image;
        image.alt = button.dataset.title;

        document.querySelector('#art-title').textContent =
            button.dataset.title;

        dialog.showModal();

    });

});

document.querySelector('#close').addEventListener('click', () => {
    dialog.close();
});

dialog.addEventListener('click', event => {

    if (event.target === dialog) {
        const rect = dialog.getBoundingClientRect();

        if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
        ) {
            dialog.close();
        }
    }

});


// ==========================================
// 4. FOOTER YEAR
// ==========================================

document.querySelector('#year').textContent =
    new Date().getFullYear();


// ==========================================
// 5. INSTAGRAM ORDER SYSTEM
// ==========================================

const INSTAGRAM_URL =
    'https://www.instagram.com/parigul.ziad/';

const briefForm = document.querySelector('#brief');
const preparedField = document.querySelector('#prepared');
const result = document.querySelector('#result');
const status = document.querySelector('#status');
const copyButton = document.querySelector('#copy');


// Prepare customer request

briefForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const data = new FormData(briefForm);

    const customerName = data.get('name').trim();
    const artworkType = data.get('type');
    const customerIdea = data.get('idea').trim();


    // Generate order message

    const message = `Hello PFZ craft! 👋

I'd like to place a custom artwork request.

👤 My Name: ${customerName}

🎨 Artwork Type: ${artworkType}

💡 My Idea:
${customerIdea}

Please let me know the price and estimated completion time.

Thank you! ❤️`;


    // Display prepared message

    preparedField.value = message;
    result.hidden = false;


    // Open Instagram immediately from the button click.
    // This helps avoid browser popup blockers.

    const instagramTab = window.open(INSTAGRAM_URL, '_blank');


    // Automatically copy the request

    try {

        await navigator.clipboard.writeText(message);

        status.textContent =
            '✓ Your request has been copied! Paste it into your Instagram DM.';

    } catch (error) {

        preparedField.focus();
        preparedField.select();

        status.textContent =
            'Please copy your request manually using Ctrl+C or your device copy option.';

    }


    // Handle popup blockers

    if (!instagramTab) {

        status.textContent +=
            ' Instagram popup was blocked. Please allow popups and click your Instagram link.';

    }

});


// ==========================================
// 6. MANUAL COPY BUTTON
// ==========================================

copyButton.addEventListener('click', async () => {

    const message = preparedField.value;

    try {

        await navigator.clipboard.writeText(message);

        status.textContent =
            '✓ Request copied successfully! Now paste it into Instagram.';

    } catch (error) {

        preparedField.focus();
        preparedField.select();

        status.textContent =
            'Select the text and copy it using Ctrl+C.';

    }

});


// ==========================================
// 7. SUPABASE PORTFOLIO LOADING
// ==========================================

(async () => {

    try {

        if (!configured()) return;

        const items = await listItems();

        const artwork = items.filter(
            item => item.kind === 'artwork'
        );

        const certificates = items.filter(
            item => item.kind === 'certificate'
        );


        // Display artwork and certificates

        function view(item) {

            const image = document.querySelector('#large');

            image.src = item.image;
            image.alt = item.title;

            document.querySelector('#art-title').textContent =
                item.title;

            dialog.querySelector('p').textContent =
                item.kind === 'certificate'
                    ? [
                        item.issuer,
                        item.year,
                        item.description
                    ].filter(Boolean).join(' · ')
                    : item.description || item.category;

            dialog.showModal();

        }


        // ==================================
        // LOAD ARTWORK
        // ==================================

        if (artwork.length) {

            const gallery = document.querySelector('.gallery');

            gallery.replaceChildren();

            document.querySelector(
                '#gallery .placeholder-note'
            ).hidden = true;


            for (const item of artwork) {

                const button = document.createElement('button');
                button.className = 'art';
                button.dataset.category = item.category;

                const box = document.createElement('div');
                box.className = 'art-image';

                const image = document.createElement('img');
                image.src = item.image;
                image.alt = item.title;
                image.loading = 'lazy';

                const badge = document.createElement('span');
                badge.textContent = 'View ↗';

                box.append(image, badge);

                const caption = document.createElement('div');
                caption.className = 'caption';

                const title = document.createElement('h3');
                const category = document.createElement('small');

                title.textContent = item.title;
                category.textContent = item.category;

                caption.append(title, category);

                button.append(box, caption);

                button.addEventListener('click', () => {
                    view(item);
                });

                gallery.append(button);

            }


            const selected =
                document.querySelector('.filter.active').dataset.filter;

            document.querySelectorAll('.art').forEach(item => {

                item.hidden =
                    selected !== 'All work' &&
                    item.dataset.category !== selected;

            });

        }


        // ==================================
        // LOAD CERTIFICATES
        // ==================================

        if (certificates.length) {

            const grid =
                document.querySelector('.certificate-grid');

            grid.replaceChildren();


            for (const item of certificates) {

                const button = document.createElement('button');

                button.className =
                    'certificate certificate-upload';

                const image = document.createElement('img');

                image.src = item.image;
                image.alt = item.title;
                image.loading = 'lazy';

                const title = document.createElement('h3');
                const details = document.createElement('p');
                const hint = document.createElement('span');

                title.textContent = item.title;

                details.textContent = [
                    item.issuer,
                    item.year
                ].filter(Boolean).join(' · ');

                hint.className = 'pending';
                hint.textContent = 'View certificate ↗';

                button.append(
                    image,
                    title,
                    details,
                    hint
                );

                button.addEventListener('click', () => {
                    view(item);
                });

                grid.append(button);

            }

        }

    } catch (error) {

        const note = document.createElement('p');

        note.className = 'placeholder-note';

        note.textContent =
            'Saved portfolio entries could not load. Please refresh to try again.';

        document.querySelector('#gallery').append(note);

        console.error('Portfolio loading error:', error);

    }

})();
