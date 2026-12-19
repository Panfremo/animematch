const AUTORA = "Pamela Freitas Moreira";

const h = React.createElement;

function App() {

    const [data, D] = React.useState(null);
    const [err, E] = React.useState('');
    const [idx, I] = React.useState(0);
    const [q, Q] = React.useState('');
    const [genre, G] = React.useState('');

    React.useEffect(() => {

        fetch('recomendacoes.json')

            .then(r => {

                if (!r.ok) {
                    throw Error(r.status);
                }

                return r.json();
            })

            .then(d => {
        D(d);
        I(d.perfil_inicial ?? 0);
    })

            .catch(() => {
                E('Não foi possível carregar os resultados.');
            });

    }, []);

    const normalizar = texto => String(texto || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();

    const p = data?.perfis?.[idx];

    const items = p?.recomendacoes || [];

    const genres = [...new Set(
        items.flatMap(x =>
            (x.genero || '')
                .split(',')
                .map(s => s.trim())
                .filter(Boolean)
        )
    )].sort();

    const filtered = items.filter(x =>

        normalizar([
            x.titulo,
            x.titulo_original,
            x.genero
        ].join(' ')).includes(normalizar(q))

        &&

        (
            !genre ||
            (x.genero || '')
                .split(',')
                .map(s => s.trim())
                .includes(genre)
        )
    );

    const destaque = items[0];

    return h(React.Fragment, null,

        // Navegação

        h('nav', null,

            h('div', {className: 'logo'},
                'Anime',
                h('b', null, 'Match')
            ),

            null
        ),


        h('main', null,

            // Banner cinematográfico

            h('header', {className: 'hero'},

                (destaque?.banner || destaque?.imagem)

                    ? h('img', {

                        key: destaque.id,

                        className: 'hero-art',

                        src: destaque.banner || destaque.imagem,

                        alt: '',

                        onError: e => {

                            if (
                                destaque.imagem &&
                                e.currentTarget.src !== destaque.imagem
                            ) {
                                e.currentTarget.src = destaque.imagem;
                            } else {
                                e.currentTarget.style.display = 'none';
                            }
                        }
                    })

                    : null,

                h('div', {className: 'hero-copy'},

                    h('span', {className: 'label'},
                        'Seleção para ' + (p?.perfil || 'você')
                    ),

                    h('h1', null,

                        destaque?.titulo ||
                        'Seu próximo anime começa aqui'
                    ),

                    h('p', null,

                        destaque
                            ? destaque.genero + ' · ' + destaque.tipo
                            : 'Descubra novas histórias com recomendações personalizadas.'
                    ),

                    destaque

                        ? h('p', {className: 'hero-score'},

                            'Nota prevista: ' +
                            Number(destaque.nota).toFixed(1) +
                            ' / 10'
                        )

                        : null,

                    h('button', {

                        className: 'hero-cta',

                        onClick: () =>
                            document
                                .getElementById('catalogo')
                                .scrollIntoView({

                                    behavior: matchMedia(
                                        '(prefers-reduced-motion: reduce)'
                                    ).matches ? 'auto' : 'smooth'
                                })

                    }, 'Explorar recomendações')
                ),


                null
            ),


            // Seleção de perfil

            h('section', {className: 'section'},

                h('div', {className: 'profile-guide'},
                    h('div', {className: 'yumi-wrap'},
                        h('img', {key: idx, src: 'yumi.svg', alt: 'Yumi, mascote do AnimeMatch'})),
                    h('div', {className: 'profile-guide-content'},
                        h('h2', null, 'Quem está assistindo?'),
                        h('div', {className: 'yumi-dialog', 'aria-live': 'polite'},
                            h('strong', {className: 'yumi-name'}, 'Yumi'),
                            p ? 'Separei ' + items.length + ' animes para ' + p.perfil + '! Vamos explorar?' : 'Oi! Escolha um perfil e vamos descobrir novas histórias juntos.'))),

                h('div', {className: 'profiles'},

                    ...(data?.perfis || []).map((x, i) =>

                        h('button', {

                            key: i,

                            className: i === idx ? 'active' : '',

                            'aria-pressed': i === idx,

                            onClick: () => {
                                I(i);
                                Q('');
                                G('');
                            }

                        }, x.perfil)
                    )
                ),

                
        h('p', {className: 'profile-genres'},
            p?.generos_favoritos?.length
                ? 'Gêneros preferidos: ' +
                  p.generos_favoritos.join(' · ')
                : ''
        ),

        h('div', {className: 'favorites'},
        

                    ...(p?.favoritos || []).map(x =>

                        h('span', {key: x.id},
                            x.titulo
                        )
                    )
                )
            ),


            // Catálogo de recomendações

            h('section', {
                className: 'section',
                id: 'catalogo'
            },

                h('h2', null,
                    'Recomendados para você'
                ),

                h('p', {className: 'muted'},
                    'Descubra novas histórias selecionadas pelo algoritmo de filtragem colaborativa.'
                ),

                h('div', {className: 'controls'},

                    h('input', {

                        value: q,

                        onChange: e => Q(e.target.value),

                        placeholder: 'Buscar anime...',

                        'aria-label': 'Buscar anime'
                    }),

                    h('select', {

                        value: genre,

                        onChange: e => G(e.target.value),

                        'aria-label': 'Gênero'
                    },

                        h('option', {value: ''},
                            'Todos os gêneros'
                        ),

                        ...genres.map(g =>
                            h('option', {key: g}, g)
                        )
                    )
                ),

                h('p', {
                    role: 'status',
                    className: 'muted'
                },

                    err ||

                    (!data
                        ? 'Carregando...'
                        : filtered.length + ' recomendações'
                    )
                ),

                h('div', {className: 'grid'},

                    ...filtered.map(x =>

                        h('article', {
                            className: 'card',
                            key: x.id
                        },

                            h('div', {className: 'cover'},

                                h('div', {className: 'placeholder'},
                                    x.titulo
                                ),

                                x.imagem

                                    ? h('img', {

                                        src: x.imagem,

                                        alt: 'Capa de ' + x.titulo,

                                        loading: 'lazy',

                                        onError: e => {
                                            e.currentTarget.style.display = 'none';
                                        }
                                    })

                                    : null,

                                h('span', {className: 'rank'},
                                    '#' + (items.indexOf(x) + 1)
                                )
                            ),

                            h('div', {className: 'body'},

                                h('span', {className: 'score'},

                                    'Nota prevista: ' +
                                    Number(x.nota).toFixed(1) +
                                    ' / 10'
                                ),

                                
        h('span', {className: 'general-score'},

            x.nota_geral != null

                ? 'Avaliação geral: ' +
                  Number(x.nota_geral).toFixed(1) +
                  ' / 10'

                : 'Avaliação geral indisponível'
        ),

        h('h3', null, x.titulo),
        

                                h('p', null,
                                    x.genero + ' · ' + x.tipo
                                ),

                                h('a', {

                                    href:
                                        'https://myanimelist.net/anime/' +
                                        x.id,

                                    target: '_blank',

                                    rel: 'noopener noreferrer'

                                }, 'Conhecer anime')
                            )
                        )
                    )
                )
            ),


            // Avaliação do algoritmo

            h('section', {className: 'section'},

                h('h2', null,
                    'Como o modelo se saiu'
                ),

                h('p', {className: 'muted'},
                    'Resultados da avaliação no conjunto de teste. Quanto menores os erros, melhor.'
                ),

                h('div', {className: 'metrics'},

                    ...(data?.metricas || []).map(m =>

                        h('div', {
                            className: 'metric',
                            key: m.Modelo
                        },

                            m.Modelo,

                            h('strong', null,
                                'MAE ' + Number(m.MAE).toFixed(3)
                            ),

                            h('span', null,
                                'RMSE ' + Number(m.RMSE).toFixed(3)
                            )
                        )
                    )
                )
            ),

            // Rodapé

            h('footer', null,

                h('p', null,
                    'AnimeMatch — Seu próximo anime começa aqui'
                ),

                h('p', null,
                    AUTORA + ' · IFTM · Ciência de Dados'
                ),

                h('p', null,
                    'Base de dados: Anime Recommendations Database / MyAnimeList'
                ),

                h('p', null,
                    'Capas e banners: AniList. Direitos pertencentes aos respectivos titulares.'
                ),

                h('p', null,
                    'Mascote original: Yumi'
                )
            )
        )
    );
}

ReactDOM.createRoot(
    document.getElementById('root')
).render(h(App));
