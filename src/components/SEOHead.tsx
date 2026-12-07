import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Imovel } from '../data/mockData';
import { generateSeoTitle, generateSeoDescription, generateSeoKeywords, extractAutoSeoInfo } from '../utils/autoSeoExtractor';
import { useTheme } from '../contexts/ThemeContext';

interface SEOHeadProps {
  imovel?: Imovel;
  title?: string;
  description?: string;
  image?: string;
  url?: string;
}

export function SEOHead({ imovel, title, description, image, url }: SEOHeadProps) {
  const { theme } = useTheme();
  
  // Gerar meta tags específicas para imóvel usando SEO automático
  const generatePropertyMeta = (property: Imovel) => {
    const autoSeoTitle = generateSeoTitle(property);
    const autoSeoDescription = generateSeoDescription(property);
    const autoSeoKeywords = generateSeoKeywords(property);
    const autoInfo = extractAutoSeoInfo(property);
    
    const propertyPrice = new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(property.valor);

    return {
      title: autoSeoTitle,
      description: autoSeoDescription,
      keywords: autoSeoKeywords.join(', '),
      image: property.capa,
      price: propertyPrice,
      location: `${property.bairro}, ${property.cidade}/${property.estado}`,
      area: `${property.metros_quadrados}${property.unidade_area}`,
      rooms: property.quartos,
      bathrooms: property.banheiros,
      type: property.tipo,
      autoInfo
    };
  };

  const meta = imovel ? generatePropertyMeta(imovel) : {
    title: title || `${theme.siteName} - Encontre seu imóvel ideal`,
    description: description || 'Encontre apartamentos, casas, terrenos e imóveis comerciais. A melhor plataforma imobiliária com as melhores ofertas.',
    image: image || theme.logoHorizontal || '/default-property.jpg'
  };

  const currentUrl = url || window.location.href;
  const siteName = theme.siteName;

  return (
    <Helmet>
      {/* Meta Tags Básicas */}
      <title>{meta.title}</title>
      <meta name="description" content={meta.description} />
      <meta name="keywords" content={imovel ? meta.keywords : 'imóveis, apartamentos, casas, terrenos, venda, aluguel'} />
      
      {/* Open Graph / Facebook */}
      <meta property="og:type" content={imovel ? "product" : "website"} />
      <meta property="og:url" content={currentUrl} />
      <meta property="og:title" content={meta.title} />
      <meta property="og:description" content={meta.description} />
      <meta property="og:image" content={meta.image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:locale" content="pt_BR" />
      {imovel && (
        <>
          <meta property="og:image:alt" content={`Foto do imóvel: ${imovel.titulo}`} />
          {!imovel.valor_venda_na && (
            <>
              <meta property="product:price:amount" content={imovel.valor.toString()} />
              <meta property="product:price:currency" content="BRL" />
            </>
          )}
          <meta property="place:location:latitude" content={imovel.latitude || ''} />
          <meta property="place:location:longitude" content={imovel.longitude || ''} />
        </>
      )}
      
      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={currentUrl} />
      <meta property="twitter:title" content={meta.title} />
      <meta property="twitter:description" content={meta.description} />
      <meta property="twitter:image" content={meta.image} />
      
      {/* Meta Tags Específicas para Imóveis */}
      {imovel && (
        <>
          <meta name="geo.region" content={`BR-${imovel.estado}`} />
          <meta name="geo.placename" content={`${imovel.cidade}, ${imovel.estado}`} />
          <meta name="ICBM" content="" />
          {!imovel.valor_venda_na && (
            <>
              <meta property="product:price:amount" content={imovel.valor.toString()} />
              <meta property="product:price:currency" content="BRL" />
            </>
          )}
        </>
      )}
      
      {/* Canonical URL */}
      <link rel="canonical" href={currentUrl} />
      
      {/* Robots */}
      <meta name="robots" content="index, follow" />
      <meta name="googlebot" content="index, follow" />
    </Helmet>
  );
}

// Função utilitária para gerar Schema Markup JSON-LD com informações extraídas automaticamente
export function generatePropertySchema(imovel: Imovel, url: string) {
  const autoInfo = extractAutoSeoInfo(imovel);
  const seoTitle = generateSeoTitle(imovel);
  const seoDescription = generateSeoDescription(imovel);
  
  // Construir amenities baseado nas informações extraídas
  const amenities = [];
  
  // Adicionar garagem
  if (imovel.garagem > 0) {
    amenities.push({
      "@type": "LocationFeatureSpecification",
      "name": "Garagem",
      "value": imovel.garagem
    });
  }
  
  // Adicionar características extraídas automaticamente
  if (autoInfo.caracteristicas) {
    autoInfo.caracteristicas.forEach(caracteristica => {
      amenities.push({
        "@type": "LocationFeatureSpecification",
        "name": caracteristica.replace('_', ' '),
        "value": true
      });
    });
  }
  
  // Adicionar comodidades extraídas automaticamente
  if (autoInfo.comodidades) {
    autoInfo.comodidades.forEach(comodidade => {
      amenities.push({
        "@type": "LocationFeatureSpecification",
        "name": comodidade.replace('_', ' '),
        "value": true
      });
    });
  }
  
  // Adicionar campos customizados
  Object.entries(imovel.campos_customizados).forEach(([key, value]) => {
    amenities.push({
      "@type": "LocationFeatureSpecification",
      "name": key,
      "value": value
    });
  });
  
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    "name": seoTitle,
    "description": seoDescription,
    "url": url,
    "image": [imovel.capa, ...imovel.fotos.map(foto => foto.url)],
    "offers": {
      "@type": "Offer",
      ...(!imovel.valor_venda_na ? {
        "price": imovel.valor,
        "priceCurrency": "BRL"
      } : {
        "description": "Preço sob consulta"
      }),
      "availability": "https://schema.org/InStock",
      "seller": {
        "@type": "Organization",
        "name": "ImóvelPro"
      }
    },
    "address": {
      "@type": "PostalAddress",
      "addressLocality": imovel.cidade,
      "addressRegion": imovel.estado,
      "addressCountry": "BR",
      "streetAddress": autoInfo.endereco_completo || imovel.bairro,
      "postalCode": autoInfo.cep || ""
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": "",
      "longitude": ""
    },
    "floorSize": {
      "@type": "QuantitativeValue",
      "value": autoInfo.area_total || imovel.metros_quadrados,
      "unitCode": imovel.unidade_area === 'm²' ? 'MTK' : 'HAR'
    },
    "numberOfRooms": imovel.quartos,
    "numberOfBathroomsTotal": imovel.banheiros,
    "numberOfFullBathrooms": autoInfo.suites || 0,
    "yearBuilt": autoInfo.ano_construcao,
    "floorLevel": autoInfo.andar,
    "amenityFeature": amenities,
    "datePosted": new Date().toISOString(),
    "category": imovel.tipo,
    "additionalProperty": [
      ...(autoInfo.condicao ? [{
        "@type": "PropertyValue",
        "name": "Condição",
        "value": autoInfo.condicao
      }] : []),
      ...(autoInfo.orientacao_solar ? [{
        "@type": "PropertyValue",
        "name": "Orientação Solar",
        "value": autoInfo.orientacao_solar
      }] : []),
      ...(autoInfo.iptu ? [{
        "@type": "PropertyValue",
        "name": "IPTU Mensal",
        "value": autoInfo.iptu,
        "unitCode": "BRL"
      }] : []),
      ...(autoInfo.condominio ? [{
        "@type": "PropertyValue",
        "name": "Condomínio Mensal",
        "value": autoInfo.condominio,
        "unitCode": "BRL"
      }] : [])
    ]
  };
}
