import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import NewsCards from '../homeRes/NewsCards';

import './ChurchDetailPage.css';
import { fetchChurchById } from '../../api';

function ChurchDetailPage() {
  const [church, setChurch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageDimensions, setImageDimensions] = useState({});
  const { id } = useParams();
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const churchDetails = await fetchChurchById(id, i18n.language);
        setChurch(churchDetails);
      } catch (err) {
        console.error("Error fetching church details:", err);
        setError("Failed to load church details");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id, i18n.language]);

  const detectOrientation = (imgId, url) => {
    const img = new Image();
    img.onload = () => {
      setImageDimensions(prev => ({
        ...prev,
        [imgId]: img.width > img.height ? 'landscape' : 'portrait'
      }));
    };
    img.src = url;
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!church) return <div>Church not found</div>;

  return (
    <div className="church-detail-page">
      <div
        className="church-banner"
        style={{
          backgroundImage: church.bannerUrl?.url ? `url(${church.bannerUrl.url})` : 'none',
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
        }}
      >
        <div className="banner-content">
          <h1>{church.NameOfTheChurch}</h1>
          <div className="divider"></div>
        </div>
      </div>
      <div className="church-detail-content">
        <div className="church-detail-text">
          <h1>{church.NameOfTheChurch}</h1>
          <h2>{t('churchPages.history')}</h2>
          <div className="church-description" dangerouslySetInnerHTML={{__html: church.description_html}}></div>
          <h2>{t('churchPages.service')}</h2>
          {church.services && church.services.length > 0 ? (
            church.services.map((item) => (
              <p key={item.id}>{item.service}</p>
            ))
          ) : (
            <p>No services available</p>
          )}
          <h2>{t('churchPages.contact')}</h2>
          {church.contact ? (
            <>
              <p>{church.contact.name}</p>
              <p>{church.contact.phone}</p>
              <p>{church.contact.address}</p>
            </>
          ) : (
            <p>No contact information available</p>
          )}
        </div>

        {church.images && church.images.length > 0 && (
          <div className="church-images-section">
            <div className="church-images-grid">
              {church.images.map((img) => {
                if (img.image && img.image.url) {
                  const orientation = imageDimensions[img.id] || 'landscape';
                  detectOrientation(img.id, img.image.url);
                  
                  return (
                    <div key={img.id} className="image-card">
                      <div className={`image-card-wrapper ${orientation}`}>
                        <img
                          src={img.image.url}
                          alt={`Church ${img.id}`}
                          className="image-card-img"
                          onError={(e) => {
                            console.error("Error loading image:", img.image.url);
                          }}
                        />
                      </div>
                    </div>
                  );
                }
                return null;
              })}
            </div>
          </div>
        )}
      </div>

      <NewsCards />
    </div>
  );
}

export default ChurchDetailPage;